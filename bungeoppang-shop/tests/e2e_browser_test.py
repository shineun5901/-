import base64
import hashlib
import http.server
import json
import os
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
GAME_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SCREENSHOT_DIR = os.environ.get("SCREENSHOT_DIR", os.path.join(os.path.dirname(__file__), "screenshots"))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=GAME_DIR, **kwargs)

    def log_message(self, format, *args):
        pass


class SimpleCDP:
    """Minimal RFC6455 WebSocket client over stdlib socket for Chrome DevTools Protocol."""

    def __init__(self, host, port, path):
        self.sock = socket.create_connection((host, port), timeout=10)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self.msg_id = 0
        self.events = []

    def _send_frame(self, text):
        data = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(data)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        self.sock.sendall(bytes(header) + masked)

    def _recv_exact(self, n):
        buf = bytearray()
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError("WebSocket closed")
            buf.extend(chunk)
        return bytes(buf)

    def _recv_frame(self):
        b1, b2 = self._recv_exact(2)
        opcode = b1 & 0x0F
        masked = b2 & 0x80
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack("!H", self._recv_exact(2))[0]
        elif length == 127:
            length = struct.unpack("!Q", self._recv_exact(8))[0]
        mask = self._recv_exact(4) if masked else None
        payload = self._recv_exact(length)
        if mask:
            payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        if opcode == 0x8:
            raise ConnectionError("WebSocket close frame")
        if opcode == 0x9:
            return None
        return payload.decode("utf-8")

    def call(self, method, params=None):
        self.msg_id += 1
        cid = self.msg_id
        self._send_frame(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            raw = self._recv_frame()
            if raw is None:
                continue
            msg = json.loads(raw)
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error for {method}: {msg['error']}")
                return msg.get("result", {})
            self.events.append(msg)

    def eval_js(self, expr):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS exception: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def find_free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def main():
    browser_exe = CHROME_PATH if os.path.exists(CHROME_PATH) else EDGE_PATH
    if not os.path.exists(browser_exe):
        print("FAIL: No Chromium/Edge browser found")
        sys.exit(1)

    os.makedirs(SCREENSHOT_DIR, exist_ok=True)

    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    http_port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base_url = f"http://127.0.0.1:{http_port}/index.html"

    cdp_port = find_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="bungeoppang_cdp_")
    proc = subprocess.Popen(
        [
            browser_exe,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            f"--remote-debugging-port={cdp_port}",
            f"--user-data-dir={user_data_dir}",
            "--window-size=1360,820",
            base_url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    cdp = None
    try:
        ws_path = None
        for _ in range(40):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{cdp_port}/json", timeout=1) as resp:
                    targets = json.loads(resp.read().decode())
                    for t in targets:
                        if t.get("type") == "page":
                            ws_url = t["webSocketDebuggerUrl"]
                            ws_path = ws_url.split(f":{cdp_port}", 1)[1]
                            break
                if ws_path:
                    break
            except Exception:
                time.sleep(0.15)

        if not ws_path:
            raise RuntimeError("Could not connect to browser CDP target")

        cdp = SimpleCDP("127.0.0.1", cdp_port, ws_path)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1360, "height": 820, "deviceScaleFactor": 1, "mobile": False})
        time.sleep(0.6)

        def save_shot(name):
            res = cdp.call("Page.captureScreenshot", {"format": "png"})
            with open(os.path.join(SCREENSHOT_DIR, name), "wb") as f:
                f.write(base64.b64decode(res["data"]))

        # 1. Start screen checks
        start_check = cdp.eval_js("""
        (() => {
          const title = document.querySelector('.game-title')?.textContent?.trim();
          const heroSvg = document.querySelector('#start-hero-character svg');
          const fishSvg = document.querySelector('#start-big-bungeoppang svg');
          const startActive = document.getElementById('screen-start').classList.contains('is-active');
          return { title, hasHero: !!heroSvg, hasFish: !!fishSvg, startActive };
        })()
        """)
        assert start_check["title"] == "따끈따끈 붕어빵 가게", f"Unexpected title: {start_check}"
        assert start_check["hasHero"] and start_check["hasFish"] and start_check["startActive"], start_check
        save_shot("01_start_screen.png")
        print("[PASS] Start screen rendered with custom SVGs and title")

        # 2. SFX toggle, HowTo modal, Dogam modal
        modal_check = cdp.eval_js("""
        (() => {
          document.getElementById('btn-menu-sfx').click();
          const muted = document.getElementById('btn-menu-sfx').getAttribute('aria-pressed');
          document.getElementById('btn-menu-sfx').click();
          const unmuted = document.getElementById('btn-menu-sfx').getAttribute('aria-pressed');

          document.getElementById('btn-how-to-play').click();
          const howtoOpen = !document.getElementById('modal-howto').classList.contains('is-hidden');
          document.querySelector('#modal-howto .modal-close-btn').click();
          const howtoClosed = document.getElementById('modal-howto').classList.contains('is-hidden');

          document.getElementById('btn-encyclopedia').click();
          const dogamOpen = !document.getElementById('modal-dogam').classList.contains('is-hidden');
          const dogamCards = document.querySelectorAll('#modal-dogam .dogam-card').length;
          document.querySelector('#modal-dogam .modal-close-btn').click();
          const dogamClosed = document.getElementById('modal-dogam').classList.contains('is-hidden');

          return { muted, unmuted, howtoOpen, howtoClosed, dogamOpen, dogamCards, dogamClosed };
        })()
        """)
        assert modal_check == {
            "muted": "false",
            "unmuted": "true",
            "howtoOpen": True,
            "howtoClosed": True,
            "dogamOpen": True,
            "dogamCards": 12,
            "dogamClosed": True,
        }, modal_check
        print("[PASS] Start screen buttons (SFX toggle, How-To modal, Dogam modal) work cleanly")

        # 3. Start Game
        cdp.eval_js("document.getElementById('btn-game-start').click()")
        time.sleep(0.9)  # Let first customer spawn
        game_init = cdp.eval_js("""
        (() => {
          const st = window.__BUNGEOPPANG_DEBUG__.getState();
          return {
            gameActive: document.getElementById('screen-game').classList.contains('is-active'),
            grillCount: document.querySelectorAll('.grill-slot').length,
            trayCount: document.querySelectorAll('.tray-slot').length,
            customerCount: st.customers.filter(Boolean).length,
            firstOrder: st.customers.find(Boolean)?.order?.map(o => o.flavor) || []
          };
        })()
        """)
        assert game_init["gameActive"] and game_init["grillCount"] == 4 and game_init["trayCount"] == 6, game_init
        assert game_init["customerCount"] >= 1, "First customer did not spawn"
        print("[PASS] Game started, HUD/grill/tray initialized, customer spawned:", game_init["firstOrder"])

        # 4. Cook using bottom buttons & ingredient selection -> match first customer's order!
        target_flavor = game_init["firstOrder"][0]
        cdp.eval_js(f"""
        (() => {{
          document.querySelector('.ingredient-card[data-flavor="{target_flavor}"]').click();
          document.getElementById('btn-act-batter').click();
          document.getElementById('btn-act-filling').click();
        }})()
        """)
        # Poll until slot 0 reaches PERFECT window (65~82)
        for _ in range(80):
            prog = cdp.eval_js("window.__BUNGEOPPANG_DEBUG__.getState().grill[0].progress")
            if prog >= 67:
                break
            time.sleep(0.1)

        save_shot("02_cooking_perfect.png")

        serve_res = cdp.eval_js(f"""
        (() => {{
          document.getElementById('btn-act-take').click();
          const st = window.__BUNGEOPPANG_DEBUG__.getState();
          const trayPerfect = st.tray[0]?.isPerfect;
          const custIdx = st.customers.findIndex(c => c && !c.leaving && c.order.some(o => !o.done && o.flavor === '{target_flavor}'));
          document.querySelector(`.customer-slot[data-customer-index="${{custIdx}}"]`).click();
          return {{
            trayPerfect,
            score: st.score,
            soldTotal: st.soldTotal,
            perfectCount: st.perfectCount,
            combo: st.combo
          }};
        }})()
        """)
        assert serve_res["trayPerfect"] is True, f"Expected perfect bake, got {serve_res}"
        assert serve_res["score"] > 0 and serve_res["soldTotal"] == 1 and serve_res["perfectCount"] == 1, serve_res
        print("[PASS] Perfect bake + serve customer succeeded:", serve_res)

        # 5. Test early raw take-out failure & burnt failure
        raw_res = cdp.eval_js("""
        (() => {
          document.querySelector('.grill-slot[data-grill-index="1"]').click(); // pour batter
          document.querySelector('.grill-slot[data-grill-index="1"]').click(); // add filling & start baking
          document.querySelector('.grill-slot[data-grill-index="1"]').click(); // take out immediately (<35%) -> raw fail!
          const st = window.__BUNGEOPPANG_DEBUG__.getState();
          return {
            slotState: st.grill[1].state,
            rawUnlocked: !!st.dogam.foods.raw
          };
        })()
        """)
        assert raw_res["slotState"] == "empty" and raw_res["rawUnlocked"] is True, raw_res
        print("[PASS] Raw undercooked failure detected and recorded in dogam")

        # Test burnt animation & discard
        cdp.eval_js("""
        (() => {
          document.querySelector('.grill-slot[data-grill-index="2"]').click();
          document.querySelector('.grill-slot[data-grill-index="2"]').click();
          window.__BUNGEOPPANG_DEBUG__.getState().grill[2].progress = 99;
        })()
        """)
        time.sleep(0.25)
        burnt_res = cdp.eval_js("""
        (() => {
          const st = window.__BUNGEOPPANG_DEBUG__.getState();
          const wasBurnt = st.grill[2].state === 'burnt';
          const hasBurntClass = document.querySelector('.grill-slot[data-grill-index="2"]').classList.contains('is-burnt');
          document.querySelector('.grill-slot[data-grill-index="2"]').click(); // discard
          return { wasBurnt, hasBurntClass, afterDiscard: st.grill[2].state, burntUnlocked: !!st.dogam.foods.burnt };
        })()
        """)
        assert burnt_res["wasBurnt"] and burnt_res["hasBurntClass"] and burnt_res["afterDiscard"] == "empty" and burnt_res["burntUnlocked"], burnt_res
        print("[PASS] Burnt state, animation class, discard, and dogam unlock verified")

        # 5b. Test wrong flavor penalty -> life decreases by 1
        wrong_res = cdp.eval_js("""
        (() => {
          const st = window.__BUNGEOPPANG_DEBUG__.getState();
          // Ensure a customer is present
          const custIdx = st.customers.findIndex(c => c && !c.leaving);
          const wanted = st.customers[custIdx].order.find(o => !o.done).flavor;
          const wrongFlavor = ['redbean', 'custard', 'matcha'].find(f => f !== wanted);
          const lifeBefore = st.life;
          // Put wrongFlavor onto tray[0] via cooking slot 3
          document.querySelector(`.ingredient-card[data-flavor="${wrongFlavor}"]`).click();
          document.querySelector('.grill-slot[data-grill-index="3"]').click();
          document.querySelector('.grill-slot[data-grill-index="3"]').click();
          st.grill[3].progress = 72;
          document.querySelector('.grill-slot[data-grill-index="3"]').click();
          const trayIdx = st.tray.findIndex(t => t && t.flavor === wrongFlavor);
          document.querySelector(`.tray-slot[data-tray-index="${trayIdx}"]`).click();
          document.querySelector(`.customer-slot[data-customer-index="${custIdx}"]`).click();
          return { lifeBefore, lifeAfter: st.life, comboAfter: st.combo };
        })()
        """)
        assert wrong_res["lifeAfter"] == wrong_res["lifeBefore"] - 1 and wrong_res["comboAfter"] == 0, wrong_res
        print("[PASS] Wrong flavor order penalty (-1 life, combo reset) verified:", wrong_res)

        # 6. Test Level Up up to LV.5 & Pause/Resume
        level_res = cdp.eval_js("""
        (() => {
          window.__BUNGEOPPANG_DEBUG__.addScore(3600);
          return {
            level: window.__BUNGEOPPANG_DEBUG__.getState().level,
            badge: document.getElementById('hud-level-badge').textContent
          };
        })()
        """)
        assert level_res["level"] == 5 and level_res["badge"] == "LV.5", level_res

        cdp.eval_js("document.getElementById('btn-hud-pause').click()")
        t1 = cdp.eval_js("window.__BUNGEOPPANG_DEBUG__.getState().timeLeft")
        time.sleep(0.4)
        t2 = cdp.eval_js("window.__BUNGEOPPANG_DEBUG__.getState().timeLeft")
        assert abs(t1 - t2) < 0.001, f"Timer kept running while paused: {t1} -> {t2}"
        cdp.eval_js("document.getElementById('btn-pause-resume').click()")
        print("[PASS] Level 5 progression and Pause/Resume timer freeze verified")

        # 7. Test Game Over -> Result Screen -> Retry & Home
        cdp.eval_js("window.__BUNGEOPPANG_DEBUG__.setTimeLeft(0.1)")
        time.sleep(0.3)
        result_check = cdp.eval_js("""
        (() => {
          return {
            resultActive: document.getElementById('screen-result').classList.contains('is-active'),
            grade: document.getElementById('result-grade-title').textContent.trim(),
            scoreText: document.getElementById('res-score').textContent.trim(),
            soldText: document.getElementById('res-sold').textContent.trim()
          };
        })()
        """)
        assert result_check["resultActive"] and result_check["grade"] == "붕어빵 명장", result_check
        save_shot("03_result_screen.png")
        print("[PASS] Result screen verified:", result_check)

        # Retry & Return Home
        retry_home = cdp.eval_js("""
        (() => {
          document.getElementById('btn-result-retry').click();
          const retryActive = document.getElementById('screen-game').classList.contains('is-active');
          const resetScore = window.__BUNGEOPPANG_DEBUG__.getState().score;
          document.getElementById('btn-hud-pause').click();
          document.getElementById('btn-pause-home').click();
          const homeActive = document.getElementById('screen-start').classList.contains('is-active');
          return { retryActive, resetScore, homeActive };
        })()
        """)
        assert retry_home == {"retryActive": True, "resetScore": 0, "homeActive": True}, retry_home
        print("[PASS] Retry and return-to-home flows verified")

        # 8. Mobile responsive check (390x844)
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        cdp.eval_js("document.getElementById('btn-game-start').click()")
        time.sleep(0.5)
        mobile_check = cdp.eval_js("""
        (() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          const startBtnRect = document.getElementById('btn-act-batter').getBoundingClientRect();
          const grillRect = document.querySelector('.grill-station').getBoundingClientRect();
          const standRect = document.querySelector('.stand-station').getBoundingClientRect();
          return {
            overflow,
            innerWidth: window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            batterBtnWidth: startBtnRect.width,
            batterBtnHeight: startBtnRect.height,
            noOverlap: grillRect.bottom <= standRect.top + 1
          };
        })()
        """)
        assert not mobile_check["overflow"] and mobile_check["batterBtnWidth"] > 40 and mobile_check["noOverlap"], mobile_check
        save_shot("04_mobile_game.png")
        print("[PASS] Mobile 390x844 responsive layout verified:", mobile_check)

        # 9. Reload persistence & zero runtime errors check
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1360, "height": 820, "deviceScaleFactor": 1, "mobile": False})
        cdp.call("Page.reload")
        time.sleep(0.5)
        reload_ok = cdp.eval_js("""
        (() => {
          document.getElementById('btn-encyclopedia').click();
          const unlockedFoods = document.querySelectorAll('#dogam-bungeoppang-grid .dogam-card:not(.is-locked)').length;
          return {
            startActive: document.getElementById('screen-start').classList.contains('is-active'),
            unlockedFoods
          };
        })()
        """)
        assert reload_ok["startActive"] and reload_ok["unlockedFoods"] >= 3, reload_ok
        print("[PASS] Reload clean and Dogam persistence verified:", reload_ok)

        # Check for any uncaught runtime exceptions in CDP events
        exceptions = [e for e in cdp.events if e.get("method") == "Runtime.exceptionThrown"]
        assert len(exceptions) == 0, f"Uncaught JS exceptions: {exceptions}"
        print("[PASS] Zero uncaught JS exceptions!")
        print("\nALL E2E BROWSER TESTS PASSED!")
    finally:
        if cdp:
            cdp.close()
        proc.terminate()
        httpd.shutdown()


if __name__ == "__main__":
    main()
