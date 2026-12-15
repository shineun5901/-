/**
 * 따끈따끈 붕어빵 가게 - Core Game Engine & UI Controller
 */
(function (global) {
  const Art = global.BungeoppangArt;
  const Audio = global.BungeoppangAudio;

  const STORAGE_KEY = "bungeoppang-shop-dogam-v1";
  const INITIAL_TIME = 95;
  const MAX_LIFE = 3;
  const GRILL_COUNT = 4;
  const TRAY_CAPACITY = 6;

  const LEVEL_CONFIGS = [
    {
      level: 1,
      minScore: 0,
      nextScore: 600,
      maxCustomers: 2,
      spawnInterval: 4.5,
      patience: 20,
      bakeSpeed: 13.5,
      flavors: ["redbean", "custard"],
      maxOrderItems: 1,
      vipChance: 0,
      tip: "LV.1: 팥과 슈크림 주문이 천천히 들어와요!",
    },
    {
      level: 2,
      minScore: 600,
      nextScore: 1400,
      maxCustomers: 2,
      spawnInterval: 3.6,
      patience: 17.5,
      bakeSpeed: 15.2,
      flavors: ["redbean", "custard", "matcha"],
      maxOrderItems: 2,
      vipChance: 0,
      tip: "LV.2: 녹차 크림 붕어빵 주문이 시작됐어요!",
    },
    {
      level: 3,
      minScore: 1400,
      nextScore: 2400,
      maxCustomers: 3,
      spawnInterval: 3.0,
      patience: 15.0,
      bakeSpeed: 16.8,
      flavors: ["redbean", "custard", "matcha"],
      maxOrderItems: 2,
      vipChance: 0,
      tip: "LV.3: 한 번에 2개씩 주문하는 손님이 늘어나요!",
    },
    {
      level: 4,
      minScore: 2400,
      nextScore: 3600,
      maxCustomers: 3,
      spawnInterval: 2.5,
      patience: 13.2,
      bakeSpeed: 18.2,
      flavors: ["redbean", "custard", "matcha"],
      maxOrderItems: 2,
      vipChance: 0.12,
      tip: "LV.4: 여러 손님이 동시에 몰려와요! 서두르세요!",
    },
    {
      level: 5,
      minScore: 3600,
      nextScore: null,
      maxCustomers: 3,
      spawnInterval: 2.1,
      patience: 12.2,
      bakeSpeed: 19.8,
      flavors: ["redbean", "custard", "matcha"],
      maxOrderItems: 3,
      vipChance: 0.38,
      tip: "LV.5: 특별 손님과 3개 대량 주문이 등장합니다!",
    },
  ];

  const DOGAM_BUNGEOPPANG = [
    { id: "redbean", name: "팥 붕어빵", desc: "달콤한 통팥이 가득 들어간 겨울의 클래식!", flavor: "redbean", perfect: false },
    { id: "custard", name: "슈크림 붕어빵", desc: "부드럽고 고소한 바닐라 커스타드 크림!", flavor: "custard", perfect: false },
    { id: "matcha", name: "녹차 크림 붕어빵", desc: "향긋하고 쌉싸름한 수제 말차 크림!", flavor: "matcha", perfect: false },
    { id: "perfect", name: "황금 PERFECT 붕어빵", desc: "황금 타이밍에 맞춰 구워낸 환상의 붕어빵!", flavor: "redbean", perfect: true },
    { id: "raw", name: "덜 익은 붕어빵", desc: "너무 일찍 꺼내 뽀얀 반죽 상태예요.", special: "raw" },
    { id: "burnt", name: "새까만 탄 붕어빵", desc: "한눈팔다 새까맣게 태워버렸어요!", special: "burnt" },
  ];

  const state = {
    screen: "start", // start | game | result
    running: false,
    paused: false,
    timeLeft: INITIAL_TIME,
    life: MAX_LIFE,
    score: 0,
    level: 1,
    combo: 0,
    maxCombo: 0,
    soldTotal: 0,
    perfectCount: 0,
    soldByFlavor: { redbean: 0, custard: 0, matcha: 0 },
    selectedFlavor: "redbean",
    activeSlotIndex: 0,
    selectedTrayIndex: null,
    grill: [],
    tray: [],
    customers: [null, null, null],
    spawnTimer: 1.0,
    clerkMood: "idle",
    clerkMoodTimer: 0,
    lastFrameTime: 0,
    endReason: "",
    dragTrayIndex: null,
    dogam: {
      foods: {},
      customers: {},
    },
  };

  let nextUid = 1;
  function uid() {
    return nextUid++;
  }

  // ==================== DOM CACHE ====================
  const dom = {};
  function cacheDom() {
    dom.stage = document.getElementById("game-stage");
    dom.backdrop = document.getElementById("winter-backdrop");
    dom.snowCanvas = document.getElementById("snow-canvas");
    dom.screenStart = document.getElementById("screen-start");
    dom.screenGame = document.getElementById("screen-game");
    dom.screenResult = document.getElementById("screen-result");

    dom.startHeroChar = document.getElementById("start-hero-character");
    dom.startBigFish = document.getElementById("start-big-bungeoppang");
    dom.startAwningBulbs = document.getElementById("start-awning-bulbs");

    dom.hudTimeVal = document.getElementById("hud-time-value");
    dom.hudTimeFill = document.getElementById("hud-time-fill");
    dom.hudLifeIcons = document.getElementById("hud-life-icons");
    dom.hudScoreVal = document.getElementById("hud-score-value");
    dom.hudLevelBadge = document.getElementById("hud-level-badge");
    dom.hudComboBadge = document.getElementById("hud-combo-badge");
    dom.hudPowerState = document.getElementById("hud-power-state");
    dom.hudPowerFill = document.getElementById("hud-power-fill");
    dom.hudPowerPointer = document.getElementById("hud-power-pointer");
    dom.levelGoalHint = document.getElementById("level-goal-hint");

    dom.customerSlots = document.getElementById("customer-slots");
    dom.clerkCharacter = document.getElementById("clerk-character");
    dom.clerkSpeech = document.getElementById("clerk-speech");
    dom.grillGrid = document.getElementById("grill-grid");
    dom.displayTray = document.getElementById("display-tray");
    dom.standCount = document.getElementById("stand-count");
    dom.dynamicTipText = document.getElementById("dynamic-tip-text");

    dom.dockTrayMini = document.getElementById("dock-tray-mini");
    dom.activeSlotPreview = document.getElementById("active-slot-preview");
    dom.activeSlotTitle = document.getElementById("active-slot-title");
    dom.activeSlotDesc = document.getElementById("active-slot-desc");

    dom.btnBatter = document.getElementById("btn-act-batter");
    dom.btnFilling = document.getElementById("btn-act-filling");
    dom.btnTake = document.getElementById("btn-act-take");
    dom.btnTrash = document.getElementById("btn-act-trash");

    dom.vfxLayer = document.getElementById("vfx-layer");

    dom.overlayPause = document.getElementById("overlay-pause");
    dom.modalHowto = document.getElementById("modal-howto");
    dom.modalDogam = document.getElementById("modal-dogam");
    dom.dogamFoodGrid = document.getElementById("dogam-bungeoppang-grid");
    dom.dogamCustomerGrid = document.getElementById("dogam-customer-grid");

    dom.resGradeBadge = document.getElementById("result-grade-badge");
    dom.resEndReason = document.getElementById("result-end-reason");
    dom.resGradeTitle = document.getElementById("result-grade-title");
    dom.resGradeComment = document.getElementById("result-grade-comment");
    dom.resScore = document.getElementById("res-score");
    dom.resSold = document.getElementById("res-sold");
    dom.resPerfect = document.getElementById("res-perfect");
    dom.resCombo = document.getElementById("res-combo");
    dom.resBestFlavorIcon = document.getElementById("res-best-flavor-icon");
    dom.resBestFlavor = document.getElementById("res-best-flavor");
  }

  // ==================== DOGAM PERSISTENCE ====================
  function loadDogam() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state.dogam.foods = parsed.foods && typeof parsed.foods === "object" ? parsed.foods : {};
        state.dogam.customers = parsed.customers && typeof parsed.customers === "object" ? parsed.customers : {};
      }
    } catch (_e) {
      // Ignore storage errors safely
    }
  }

  function saveDogam() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.dogam));
    } catch (_e) {
      // Ignore storage errors safely
    }
  }

  function unlockFood(id) {
    if (!state.dogam.foods[id]) {
      state.dogam.foods[id] = true;
      saveDogam();
    }
  }

  function unlockCustomer(id) {
    if (!state.dogam.customers[id]) {
      state.dogam.customers[id] = true;
      saveDogam();
    }
  }

  // ==================== SNOW CANVAS ====================
  const snowFlakes = [];
  function initSnow() {
    const canvas = dom.snowCanvas;
    if (!canvas) return;
    for (let i = 0; i < 60; i++) {
      snowFlakes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 3.2,
        speed: 0.04 + Math.random() * 0.08,
        drift: (Math.random() - 0.5) * 0.03,
        alpha: 0.45 + Math.random() * 0.5,
      });
    }
  }

  function updateAndDrawSnow(dt) {
    const canvas = dom.snowCanvas;
    if (!canvas) return;
    const rect = dom.stage.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < snowFlakes.length; i++) {
      const f = snowFlakes[i];
      f.y += f.speed * dt;
      f.x += f.drift * dt;
      if (f.y > 1.02) {
        f.y = -0.02;
        f.x = Math.random();
      }
      if (f.x < -0.02) f.x = 1.02;
      if (f.x > 1.02) f.x = -0.02;

      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 252, 244, ${f.alpha})`;
      ctx.fill();
    }
  }

  // ==================== STATIC ART SETUP ====================
  function hydrateStaticArt() {
    dom.backdrop.innerHTML = Art.winterBackdropSvg();
    dom.startHeroChar.innerHTML = Art.protagonistSvg("idle", true);
    dom.startBigFish.innerHTML = Art.bigShowcaseBungeoppangSvg();

    // Bulbs on start awning
    dom.startAwningBulbs.innerHTML = Array.from({ length: 13 })
      .map(() => `<span class="bulb-dot"></span>`)
      .join("");

    // Icons
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = Art.uiIcon(el.getAttribute("data-icon"));
    });

    // Ingredients
    document.querySelectorAll("[data-ingredient-art]").forEach((el) => {
      el.innerHTML = Art.ingredientSvg(el.getAttribute("data-ingredient-art"));
    });
  }

  // ==================== SCREEN & MODAL NAVIGATION ====================
  function showScreen(name) {
    state.screen = name;
    dom.screenStart.classList.toggle("is-active", name === "start");
    dom.screenGame.classList.toggle("is-active", name === "game");
    dom.screenResult.classList.toggle("is-active", name === "result");
  }

  function openModal(el) {
    Audio.playClick();
    el.classList.remove("is-hidden");
  }

  function closeModal(el) {
    Audio.playClick();
    el.classList.add("is-hidden");
  }

  function syncSfxButtons() {
    const on = Audio.enabled;
    const iconMarkup = Art.uiIcon(on ? "soundOn" : "soundOff");
    ["btn-start-sfx", "btn-menu-sfx", "btn-hud-sfx"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(on));
      btn.classList.toggle("is-muted", !on);
      const iconEl = btn.querySelector(".btn-icon");
      if (iconEl) iconEl.innerHTML = iconMarkup;
      const labelEl = btn.querySelector(".sfx-label");
      if (labelEl) labelEl.textContent = on ? "효과음 ON" : "효과음 OFF";
    });
  }

  // ==================== GAME LIFECYCLE ====================
  function resetGameData() {
    state.running = true;
    state.paused = false;
    state.timeLeft = INITIAL_TIME;
    state.life = MAX_LIFE;
    state.score = 0;
    state.level = 1;
    state.combo = 0;
    state.maxCombo = 0;
    state.soldTotal = 0;
    state.perfectCount = 0;
    state.soldByFlavor = { redbean: 0, custard: 0, matcha: 0 };
    state.selectedFlavor = "redbean";
    state.activeSlotIndex = 0;
    state.selectedTrayIndex = null;
    state.grill = Array.from({ length: GRILL_COUNT }, (_, i) => ({
      index: i,
      state: "empty",
      flavor: null,
      progress: 0,
    }));
    state.tray = Array.from({ length: TRAY_CAPACITY }, () => null);
    state.customers = [null, null, null];
    state.spawnTimer = 0.65;
    state.clerkMood = "idle";
    state.clerkMoodTimer = 0;
    state.endReason = "";
    dom.vfxLayer.innerHTML = "";
    dom.overlayPause.classList.add("is-hidden");
  }

  function startNewGame() {
    resetGameData();
    showScreen("game");
    Audio.playStart();
    setClerkSpeech("어서오세요! 따끈한 붕어빵 구워드릴게요~", "idle", 2.5);
    renderAll();
  }

  function pauseGame() {
    if (!state.running || state.paused) return;
    state.paused = true;
    Audio.playClick();
    dom.overlayPause.classList.remove("is-hidden");
  }

  function resumeGame() {
    if (!state.running || !state.paused) return;
    state.paused = false;
    state.lastFrameTime = performance.now();
    Audio.playClick();
    dom.overlayPause.classList.add("is-hidden");
  }

  function returnToHome() {
    state.running = false;
    state.paused = false;
    dom.overlayPause.classList.add("is-hidden");
    Audio.playClick();
    showScreen("start");
  }

  function finishGame(reason) {
    state.running = false;
    state.paused = false;
    state.endReason = reason;
    dom.overlayPause.classList.add("is-hidden");
    renderResultScreen();
    showScreen("result");
  }

  // ==================== LEVEL & CUSTOMERS ====================
  function getLevelConfig(lvl = state.level) {
    return LEVEL_CONFIGS[Math.min(Math.max(lvl - 1, 0), LEVEL_CONFIGS.length - 1)];
  }

  function checkLevelUp() {
    let newLevel = 1;
    for (const cfg of LEVEL_CONFIGS) {
      if (state.score >= cfg.minScore) {
        newLevel = cfg.level;
      }
    }
    if (newLevel > state.level) {
      state.level = newLevel;
      state.timeLeft = Math.min(INITIAL_TIME + 15, state.timeLeft + 4);
      Audio.playLevelUp();
      spawnLevelUpBanner(newLevel);
      setClerkSpeech(`레벨 ${newLevel} 달성! 손님이 더 많아져요!`, "happy", 2.8);
    }
  }

  function spawnCustomerIfNeeded() {
    const cfg = getLevelConfig();
    const activeCount = state.customers.filter((c) => c && !c.leaving).length;
    if (activeCount >= cfg.maxCustomers) return;

    const freeIndices = [];
    for (let i = 0; i < state.customers.length; i++) {
      if (!state.customers[i]) freeIndices.push(i);
    }
    if (freeIndices.length === 0) return;

    const slotIdx = freeIndices[Math.floor(Math.random() * freeIndices.length)];
    const isVip = Math.random() < cfg.vipChance;
    const pool = Art.CUSTOMER_CATALOG.filter((c) => (isVip ? c.vip : !c.vip));
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    let itemCount = 1;
    if (cfg.maxOrderItems === 2) {
      itemCount = Math.random() < (state.level >= 4 ? 0.72 : 0.45) ? 2 : 1;
    } else if (cfg.maxOrderItems >= 3) {
      const r = Math.random();
      itemCount = r < 0.35 ? 3 : r < 0.85 ? 2 : 1;
    }
    if (isVip && itemCount < 2) itemCount = 2;

    const order = [];
    for (let i = 0; i < itemCount; i++) {
      const flv = cfg.flavors[Math.floor(Math.random() * cfg.flavors.length)];
      order.push({ flavor: flv, done: false });
    }

    const patienceMax = Math.max(9.5, cfg.patience + (itemCount - 1) * 2.2 - (isVip ? 1.2 : 0));
    state.customers[slotIdx] = {
      uid: uid(),
      typeId: chosen.id,
      name: chosen.name,
      vip: chosen.vip,
      order,
      patience: patienceMax,
      maxPatience: patienceMax,
      entering: true,
      leaving: null, // 'happy' | 'angry'
      leaveTimer: 0,
    };

    unlockCustomer(chosen.id);
    Audio.playCustomerEnter(chosen.vip);
    renderCustomers();
  }

  // ==================== GRILL & COOKING ACTIONS ====================
  function selectFlavor(flavor) {
    if (!Art.FLAVOR_COLORS[flavor]) return;
    state.selectedFlavor = flavor;
    Audio.playClick();
    document.querySelectorAll(".ingredient-card").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.flavor === flavor);
    });
    renderBottomDock();
  }

  function selectGrillSlot(idx) {
    if (idx < 0 || idx >= GRILL_COUNT) return;
    state.activeSlotIndex = idx;
    renderGrill();
    renderBottomDock();
    renderPowerGauge();
  }

  function pourBatterOnSlot(idx) {
    const slot = state.grill[idx];
    if (!slot || slot.state !== "empty") return false;
    slot.state = "batter";
    slot.flavor = null;
    slot.progress = 0;
    Audio.playPour();
    setClerkSpeech("따끈한 반죽을 쪼르륵~", "cooking", 1.2);
    renderGrill();
    renderBottomDock();
    return true;
  }

  function addFillingOnSlot(idx) {
    const slot = state.grill[idx];
    if (!slot || slot.state !== "batter") return false;
    slot.flavor = state.selectedFlavor;
    slot.state = "baking";
    slot.progress = 1;
    Audio.playFilling();
    Audio.playSizzle(true);
    const fname = Art.FLAVOR_COLORS[slot.flavor].name;
    setClerkSpeech(`${fname} 듬뿍 넣고 지글지글~`, "cooking", 1.4);
    renderGrill();
    renderBottomDock();
    renderPowerGauge();
    return true;
  }

  function takeOutFromSlot(idx) {
    const slot = state.grill[idx];
    if (!slot) return false;

    if (slot.state === "burnt") {
      discardSlot(idx);
      return true;
    }

    if (slot.state !== "baking") return false;

    // Raw fail check (< 35%)
    if (slot.progress < 35) {
      Audio.playFail();
      unlockFood("raw");
      slot.state = "empty";
      slot.flavor = null;
      slot.progress = 0;
      state.combo = 0;
      setClerkSpeech("앗! 아직 덜 익어서 망가졌어요!", "flustered", 1.6);
      spawnPopupAtEl(dom.grillGrid.children[idx], "덜 익어 실패!", "bad");
      renderGrill();
      renderBottomDock();
      renderHud();
      return true;
    }

    // Check tray room
    const freeTrayIdx = state.tray.findIndex((item) => item === null);
    if (freeTrayIdx === -1) {
      Audio.playFail();
      setClerkSpeech("진열대가 꽉 찼어요! 먼저 손님께 주세요!", "flustered", 1.6);
      spawnPopupAtEl(dom.displayTray, "진열대 가득!", "bad");
      return false;
    }

    const isPerfect = slot.progress >= 65 && slot.progress <= 82;
    const finishedFlavor = slot.flavor;
    state.tray[freeTrayIdx] = {
      id: uid(),
      flavor: finishedFlavor,
      isPerfect,
    };

    unlockFood(finishedFlavor);
    if (isPerfect) {
      unlockFood("perfect");
      state.perfectCount += 1;
      state.score += 30;
      checkLevelUp();
      spawnPopupAtEl(dom.grillGrid.children[idx], "PERFECT! +30", "perfect");
      setClerkSpeech("완벽한 황금빛 붕어빵 완성!", "happy", 1.4);
    } else {
      spawnPopupAtEl(dom.grillGrid.children[idx], "완성!", "good");
      setClerkSpeech("노릇노릇 맛있게 구워졌어요!", "idle", 1.1);
    }

    Audio.playComplete(isPerfect);
    slot.state = "empty";
    slot.flavor = null;
    slot.progress = 0;

    // Auto-select newly made item if nothing selected on tray
    if (state.selectedTrayIndex === null) {
      state.selectedTrayIndex = freeTrayIdx;
    }

    renderAll();
    return true;
  }

  function discardSlot(idx) {
    const slot = state.grill[idx];
    if (!slot || slot.state === "empty") return false;
    Audio.playClick();
    slot.state = "empty";
    slot.flavor = null;
    slot.progress = 0;
    renderGrill();
    renderBottomDock();
    renderPowerGauge();
    return true;
  }

  function handleGrillSlotClick(idx) {
    if (!state.running || state.paused) return;
    state.activeSlotIndex = idx;
    const slot = state.grill[idx];
    if (slot.state === "empty") {
      pourBatterOnSlot(idx);
    } else if (slot.state === "batter") {
      addFillingOnSlot(idx);
    } else if (slot.state === "baking") {
      takeOutFromSlot(idx);
    } else if (slot.state === "burnt") {
      discardSlot(idx);
    }
    renderPowerGauge();
  }

  // ==================== TRAY & SERVING ====================
  function selectTraySlot(trayIdx) {
    if (!state.running || state.paused) return;
    if (!state.tray[trayIdx]) {
      state.selectedTrayIndex = null;
    } else if (state.selectedTrayIndex === trayIdx) {
      state.selectedTrayIndex = null;
    } else {
      state.selectedTrayIndex = trayIdx;
      Audio.playClick();
    }
    renderTray();
    renderCustomers();
  }

  function serveCustomer(customerIdx, explicitTrayIdx = null) {
    if (!state.running || state.paused) return;
    const customer = state.customers[customerIdx];
    if (!customer || customer.leaving) return;

    let trayIdx = explicitTrayIdx !== null ? explicitTrayIdx : state.selectedTrayIndex;

    // Smart convenience: if nothing selected, check if tray has items
    if (trayIdx === null) {
      const nonEmptyIndices = state.tray
        .map((item, i) => (item ? i : -1))
        .filter((i) => i !== -1);
      if (nonEmptyIndices.length === 0) {
        Audio.playClick();
        setClerkSpeech("먼저 붕어빵을 구워서 진열대에 올려주세요!", "flustered", 1.4);
        return;
      }
      // If only 1 distinct flavor exists on tray, serve first of that flavor
      const uniqueFlavors = new Set(nonEmptyIndices.map((i) => state.tray[i].flavor));
      if (uniqueFlavors.size === 1) {
        trayIdx = nonEmptyIndices[0];
      } else {
        Audio.playClick();
        setClerkSpeech("진열대에서 건넬 붕어빵을 먼저 클릭하세요!", "idle", 1.4);
        spawnPopupAtEl(dom.displayTray, "붕어빵을 고르세요!", "good");
        return;
      }
    }

    const item = state.tray[trayIdx];
    if (!item) return;

    // Remove item from tray
    state.tray[trayIdx] = null;
    if (state.selectedTrayIndex === trayIdx) {
      state.selectedTrayIndex = null;
    }

    // Match against customer's remaining order
    const matchIndex = customer.order.findIndex((o) => !o.done && o.flavor === item.flavor);
    const slotEl = dom.customerSlots.children[customerIdx];

    if (matchIndex === -1) {
      // Wrong flavor served!
      state.combo = 0;
      loseLife(slotEl, "주문이 틀렸어요! (-1 목숨)");
      setClerkSpeech("앗! 손님이 원한 맛이 아니에요!", "flustered", 1.8);
      renderAll();
      return;
    }

    // Correct item!
    customer.order[matchIndex].done = true;
    state.soldTotal += 1;
    state.soldByFlavor[item.flavor] += 1;

    const allDone = customer.order.every((o) => o.done);
    if (allDone) {
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const basePoints = customer.order.length * 120 + (customer.vip ? 140 : 0);
      const perfectBonus = item.isPerfect ? 60 : 0;
      const comboBonus = Math.min(state.combo - 1, 8) * 35;
      const totalGain = basePoints + perfectBonus + comboBonus;
      state.score += totalGain;

      Audio.playSuccess(state.combo);
      setClerkSpeech(
        state.combo >= 2 ? `${state.combo}콤보! 감사합니다~` : "맛있게 드세요! 감사합니다~",
        "happy",
        1.5
      );
      spawnPopupAtEl(
        slotEl,
        `+${totalGain}${state.combo >= 2 ? ` (${state.combo}콤보!)` : ""}`,
        item.isPerfect ? "perfect" : "good"
      );

      customer.leaving = "happy";
      customer.leaveTimer = 0.55;
      checkLevelUp();
    } else {
      // Partial order fulfilled (gives quick score & small patience boost)
      const partPoints = 80 + (item.isPerfect ? 40 : 0);
      state.score += partPoints;
      customer.patience = Math.min(customer.maxPatience, customer.patience + 2.5);
      Audio.playComplete(false);
      spawnPopupAtEl(slotEl, `하나 전달! +${partPoints}`, "good");
      setClerkSpeech("나머지 붕어빵도 바로 드릴게요!", "cooking", 1.1);
      checkLevelUp();
    }

    renderAll();
  }

  function loseLife(anchorEl, msg) {
    state.life = Math.max(0, state.life - 1);
    Audio.playFail();
    if (anchorEl) {
      spawnPopupAtEl(anchorEl, msg, "bad");
    }
    renderHud();
    if (state.life <= 0) {
      finishGame("목숨을 모두 잃었습니다");
    }
  }

  function setClerkSpeech(text, mood = "idle", duration = 1.6) {
    dom.clerkSpeech.textContent = text;
    if (state.clerkMood !== mood) {
      state.clerkMood = mood;
      renderClerk();
    }
    state.clerkMoodTimer = duration;
  }

  // ==================== MAIN UPDATE LOOP ====================
  function tick(now) {
    const rawDt = state.lastFrameTime ? (now - state.lastFrameTime) / 1000 : 0.016;
    const dt = Math.min(rawDt, 0.1);
    state.lastFrameTime = now;

    updateAndDrawSnow(dt);

    if (state.running && !state.paused) {
      updateGame(dt);
    }

    global.requestAnimationFrame(tick);
  }

  function updateGame(dt) {
    // 1. Countdown Timer
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      renderHud();
      finishGame("영업 시간 종료!");
      return;
    }

    // 2. Clerk Mood Reset
    if (state.clerkMoodTimer > 0) {
      state.clerkMoodTimer -= dt;
      if (state.clerkMoodTimer <= 0 && state.clerkMood !== "idle") {
        state.clerkMood = "idle";
        renderClerk();
      }
    }

    // 3. Baking Progress
    const cfg = getLevelConfig();
    let anyBaking = false;
    let grillNeedsRender = false;

    for (let i = 0; i < state.grill.length; i++) {
      const slot = state.grill[i];
      if (slot.state === "baking") {
        anyBaking = true;
        const prevStage = getBakeStage(slot.progress);
        slot.progress = Math.min(100, slot.progress + cfg.bakeSpeed * dt);
        const nextStage = getBakeStage(slot.progress);

        if (slot.progress >= 100) {
          slot.state = "burnt";
          slot.progress = 100;
          state.combo = 0;
          Audio.playBurn();
          unlockFood("burnt");
          setClerkSpeech("어머나! 붕어빵이 새까맣게 탔어요!", "flustered", 1.8);
          spawnPopupAtEl(dom.grillGrid.children[i], "타버렸다!", "bad");
          grillNeedsRender = true;
        } else if (prevStage !== nextStage) {
          grillNeedsRender = true;
        }
      }
    }

    if (anyBaking) {
      Audio.playSizzle(false);
    }

    if (grillNeedsRender) {
      renderGrill();
      renderBottomDock();
    } else {
      updateGrillProgressBarsOnly();
    }
    renderPowerGauge();

    // 4. Customer Spawning
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnCustomerIfNeeded();
      state.spawnTimer = cfg.spawnInterval * (0.85 + Math.random() * 0.3);
    }

    // 5. Customer Patience & Leaving
    let customersStructureChanged = false;
    for (let i = 0; i < state.customers.length; i++) {
      const c = state.customers[i];
      if (!c) continue;
      if (c.entering) {
        c.entering = false;
      }
      if (c.leaving) {
        c.leaveTimer -= dt;
        if (c.leaveTimer <= 0) {
          state.customers[i] = null;
          customersStructureChanged = true;
        }
        continue;
      }

      c.patience -= dt;
      if (c.patience <= 0) {
        c.patience = 0;
        c.leaving = "angry";
        c.leaveTimer = 0.55;
        state.combo = 0;
        customersStructureChanged = true;
        setClerkSpeech("손님이 너무 오래 기다려 화가 났어요!", "flustered", 1.8);
        loseLife(dom.customerSlots.children[i], "화나서 떠남! (-1 목숨)");
        if (!state.running) return;
      }
    }

    if (customersStructureChanged) {
      renderCustomers();
    } else {
      updateCustomerPatienceBarsOnly();
    }

    renderHud();
  }

  function getBakeStage(p) {
    if (p < 35) return "raw";
    if (p < 65) return "cooking";
    if (p <= 82) return "perfect";
    return "warning";
  }

  // ==================== RENDERING ====================
  function renderAll() {
    renderHud();
    renderClerk();
    renderGrill();
    renderTray();
    renderCustomers();
    renderBottomDock();
    renderPowerGauge();
  }

  function renderHud() {
    const secs = Math.ceil(state.timeLeft);
    dom.hudTimeVal.textContent = String(secs);
    const pct = Math.max(0, Math.min(100, (state.timeLeft / INITIAL_TIME) * 100));
    dom.hudTimeFill.style.width = `${pct}%`;
    dom.hudTimeFill.classList.toggle("is-low", secs <= 15);

    dom.hudLifeIcons.innerHTML = Array.from({ length: MAX_LIFE })
      .map((_, i) => `<div class="life-fish ${i >= state.life ? "is-lost" : ""}">${Art.lifeFishSvg()}</div>`)
      .join("");
    dom.hudLifeIcons.setAttribute("aria-label", `남은 목숨 ${state.life}개`);

    dom.hudScoreVal.textContent = state.score.toLocaleString("ko-KR");
    dom.hudLevelBadge.textContent = `LV.${state.level}`;

    if (state.combo >= 2) {
      dom.hudComboBadge.textContent = `${state.combo} COMBO`;
      dom.hudComboBadge.classList.remove("is-hidden");
    } else {
      dom.hudComboBadge.classList.add("is-hidden");
    }

    const cfg = getLevelConfig();
    dom.levelGoalHint.textContent = cfg.nextScore ? `다음 레벨: ${cfg.nextScore}점` : "최고 레벨 도전 중!";
    dom.dynamicTipText.textContent = cfg.tip;
  }

  function renderPowerGauge() {
    let target = state.grill[state.activeSlotIndex];
    if (!target || target.state !== "baking") {
      const anyActive = state.grill.find((s) => s.state === "baking");
      if (anyActive) target = anyActive;
    }

    if (!target || target.state === "empty") {
      dom.hudPowerFill.style.width = "0%";
      dom.hudPowerPointer.style.left = "0%";
      dom.hudPowerState.textContent = "대기 중";
      return;
    }

    if (target.state === "batter") {
      dom.hudPowerFill.style.width = "10%";
      dom.hudPowerPointer.style.left = "10%";
      dom.hudPowerState.textContent = "앙금 대기";
      return;
    }

    if (target.state === "burnt") {
      dom.hudPowerFill.style.width = "100%";
      dom.hudPowerPointer.style.left = "100%";
      dom.hudPowerState.textContent = "타버림!";
      return;
    }

    const p = Math.round(target.progress);
    dom.hudPowerFill.style.width = `${p}%`;
    dom.hudPowerPointer.style.left = `${p}%`;

    if (p < 35) dom.hudPowerState.textContent = "익히는 중";
    else if (p < 65) dom.hudPowerState.textContent = "노릇노릇";
    else if (p <= 82) dom.hudPowerState.textContent = "황금 PERFECT!";
    else dom.hudPowerState.textContent = "타기 직전!";
  }

  function renderClerk() {
    dom.clerkCharacter.innerHTML = Art.protagonistSvg(state.clerkMood, false);
  }

  function renderGrill() {
    dom.grillGrid.innerHTML = state.grill
      .map((slot, idx) => {
        const isSelected = idx === state.activeSlotIndex;
        const isPerfect = slot.state === "baking" && slot.progress >= 65 && slot.progress <= 82;
        const isBurnt = slot.state === "burnt";

        let statusText = "클릭: 반죽";
        if (slot.state === "batter") statusText = "클릭: 앙금";
        else if (slot.state === "baking") {
          if (slot.progress < 35) statusText = "익는 중...";
          else if (slot.progress < 65) statusText = "꺼내기 가능";
          else if (slot.progress <= 82) statusText = "PERFECT!";
          else statusText = "타기 직전!";
        } else if (slot.state === "burnt") {
          statusText = "클릭: 버리기";
        }

        const vfxMarkup =
          isPerfect
            ? `<div class="sparkle-overlay"><svg class="sparkle-star" style="top:6px;right:8px" viewBox="0 0 20 20"><polygon points="10,1 12,7 19,9 12,11 10,18 8,11 1,9 8,7" fill="#FFD95A" stroke="#47271D" stroke-width="1.5"/></svg></div>
               <div class="steam-overlay"><span class="steam-wisp" style="left:28%"></span><span class="steam-wisp"></span></div>`
            : isBurnt
            ? `<div class="steam-overlay"><span class="steam-wisp smoke-wisp" style="left:36%"></span><span class="steam-wisp smoke-wisp"></span></div>`
            : slot.state === "baking" && slot.progress >= 35
            ? `<div class="steam-overlay"><span class="steam-wisp" style="left:40%"></span></div>`
            : "";

        return `
        <button class="grill-slot ${isSelected ? "is-selected" : ""} ${isPerfect ? "is-perfect" : ""} ${isBurnt ? "is-burnt" : ""}"
                data-grill-index="${idx}" type="button" aria-label="${idx + 1}번 철판 틀 ${statusText}">
          <span class="grill-slot-num">${idx + 1}</span>
          <div class="grill-fish-visual">
            ${Art.grillBungeoppangSvg(slot)}
            ${vfxMarkup}
          </div>
          <div class="grill-slot-status">${statusText}</div>
          <div class="grill-mini-bar"><div class="grill-mini-fill" style="width:${Math.round(slot.progress)}%"></div></div>
        </button>`;
      })
      .join("");
  }

  function updateGrillProgressBarsOnly() {
    const nodes = dom.grillGrid.children;
    for (let i = 0; i < state.grill.length; i++) {
      const slot = state.grill[i];
      const node = nodes[i];
      if (!node) continue;
      const fill = node.querySelector(".grill-mini-fill");
      if (fill) {
        fill.style.width = `${Math.round(slot.progress)}%`;
      }
    }
  }

  function renderTray() {
    const count = state.tray.filter(Boolean).length;
    dom.standCount.textContent = `${count} / ${TRAY_CAPACITY}`;

    dom.displayTray.innerHTML = state.tray
      .map((item, idx) => {
        if (!item) {
          return `<div class="tray-slot" data-tray-index="${idx}" aria-label="빈 진열대"></div>`;
        }
        const f = Art.FLAVOR_COLORS[item.flavor];
        const isSel = state.selectedTrayIndex === idx;
        return `
        <button class="tray-slot has-item ${isSel ? "is-selected" : ""}" data-tray-index="${idx}" type="button"
                aria-label="${f.name} 붕어빵 ${item.isPerfect ? "퍼펙트" : ""}">
          ${item.isPerfect ? `<span class="tray-perfect-pip">P</span>` : ""}
          ${Art.finishedBungeoppangSvg(item.flavor, item.isPerfect)}
          <span class="tray-item-tag">${f.short}</span>
        </button>`;
      })
      .join("");

    // Bottom dock summary
    const counts = { redbean: 0, custard: 0, matcha: 0 };
    state.tray.forEach((it) => {
      if (it) counts[it.flavor] += 1;
    });
    const pills = Object.keys(counts)
      .filter((k) => counts[k] > 0)
      .map(
        (k) => `
        <span class="mini-tray-pill">
          ${Art.finishedBungeoppangSvg(k, false)}
          <span>${Art.FLAVOR_COLORS[k].short} ×${counts[k]}</span>
        </span>`
      )
      .join("");
    dom.dockTrayMini.innerHTML = pills || `<span style="font-size:11.5px;color:#856352;">진열대가 비어 있어요</span>`;
  }

  function renderCustomers() {
    const hasSelectedItem = state.selectedTrayIndex !== null && Boolean(state.tray[state.selectedTrayIndex]);

    dom.customerSlots.innerHTML = state.customers
      .map((c, idx) => {
        if (!c) {
          return `<div class="customer-slot" data-customer-index="${idx}"></div>`;
        }

        const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
        const mood =
          c.leaving === "happy"
            ? "happy"
            : c.leaving === "angry"
            ? "angry"
            : ratio < 0.35
            ? "impatient"
            : "normal";

        const barClass = ratio < 0.3 ? "is-danger" : ratio < 0.6 ? "is-mid" : "";
        const stateClasses = [
          "has-customer",
          c.entering ? "is-entering" : "",
          c.leaving === "happy" ? "is-leaving-happy" : "",
          c.leaving === "angry" ? "is-leaving-angry" : "",
          mood === "impatient" ? "is-impatient" : "",
          hasSelectedItem && !c.leaving ? "is-serve-target" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const orderChips = c.order
          .map((o) => {
            const f = Art.FLAVOR_COLORS[o.flavor];
            return `
            <span class="order-chip ${o.done ? "is-done" : ""}">
              <span class="order-chip-icon">${Art.finishedBungeoppangSvg(o.flavor, false)}</span>
              <span>${f.short}</span>
            </span>`;
          })
          .join("");

        return `
        <div class="customer-slot ${stateClasses}" data-customer-index="${idx}" role="button" tabindex="0" aria-label="${c.name} 손님 주문">
          <div class="order-bubble">
            <div class="order-bubble-head">
              <span>${c.name}</span>
              ${c.vip ? `<span class="vip-tag">특별</span>` : ""}
            </div>
            <div class="order-items-row">${orderChips}</div>
            <div class="patience-bar-track">
              <div class="patience-bar-fill ${barClass}" style="width:${Math.round(ratio * 100)}%"></div>
            </div>
          </div>
          <div class="customer-avatar-wrap">
            ${Art.customerSvg(c.typeId, mood)}
          </div>
        </div>`;
      })
      .join("");
  }

  function updateCustomerPatienceBarsOnly() {
    const nodes = dom.customerSlots.children;
    for (let i = 0; i < state.customers.length; i++) {
      const c = state.customers[i];
      const node = nodes[i];
      if (!c || !node || c.leaving) continue;

      const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
      const fill = node.querySelector(".patience-bar-fill");
      if (fill) {
        fill.style.width = `${Math.round(ratio * 100)}%`;
        fill.classList.toggle("is-mid", ratio >= 0.3 && ratio < 0.6);
        fill.classList.toggle("is-danger", ratio < 0.3);
      }

      if (ratio < 0.35 && !node.classList.contains("is-impatient")) {
        node.classList.add("is-impatient");
        const avatar = node.querySelector(".customer-avatar-wrap");
        if (avatar) avatar.innerHTML = Art.customerSvg(c.typeId, "impatient");
      }
    }
  }

  function renderBottomDock() {
    const slot = state.grill[state.activeSlotIndex] || state.grill[0];
    const flavorName = Art.FLAVOR_COLORS[state.selectedFlavor].name;

    dom.activeSlotPreview.innerHTML = Art.grillBungeoppangSvg(slot);

    let stateLabel = "비어 있음";
    if (slot.state === "batter") {
      stateLabel = "반죽 부어짐";
    } else if (slot.state === "baking") {
      const slotFlavorName = (Art.FLAVOR_COLORS[slot.flavor] || Art.FLAVOR_COLORS.redbean).name;
      stateLabel = `${slotFlavorName} 굽는 중 (${Math.round(slot.progress)}%)`;
    } else if (slot.state === "burnt") {
      stateLabel = "새까맣게 타버림";
    }

    dom.activeSlotTitle.textContent = `${slot.index + 1}번 틀 · ${stateLabel}`;
    dom.activeSlotDesc.textContent = `선택한 재료: ${flavorName}`;

    dom.btnBatter.disabled = slot.state !== "empty";
    dom.btnFilling.disabled = slot.state !== "batter";
    dom.btnTake.disabled = slot.state !== "baking";
    dom.btnTrash.disabled = slot.state === "empty";
  }

  function renderResultScreen() {
    const s = state.score;
    let tier = "beginner";
    let title = "붕어빵 초보";
    let comment = "따끈한 겨울 장사의 첫걸음을 내디뎠어요!";

    if (s >= 3600) {
      tier = "legend";
      title = "붕어빵 명장";
      comment = "온 동네가 줄 서서 먹는 전설의 붕어빵 명장이에요!";
    } else if (s >= 2200) {
      tier = "master";
      title = "붕어빵 달인";
      comment = "황금 타이밍과 손놀림이 정말 대단해요!";
    } else if (s >= 900) {
      tier = "artisan";
      title = "동네 붕어빵 장인";
      comment = "손님들의 웃음이 끊이지 않는 인기 노점이에요!";
    }

    dom.resGradeBadge.innerHTML = Art.gradeBadgeSvg(tier);
    dom.resEndReason.textContent = state.endReason || "영업 종료";
    dom.resGradeTitle.textContent = title;
    dom.resGradeComment.textContent = comment;

    dom.resScore.textContent = `${s.toLocaleString("ko-KR")}점`;
    dom.resSold.textContent = `${state.soldTotal}개`;
    dom.resPerfect.textContent = `${state.perfectCount}회`;
    dom.resCombo.textContent = `${state.maxCombo}콤보`;

    // Find best-selling flavor
    let bestFlavor = "redbean";
    let bestCount = -1;
    for (const key of ["redbean", "custard", "matcha"]) {
      if (state.soldByFlavor[key] > bestCount) {
        bestCount = state.soldByFlavor[key];
        bestFlavor = key;
      }
    }
    const labelMap = { redbean: "팥 붕어빵", custard: "슈크림 붕어빵", matcha: "녹차 크림 붕어빵" };
    dom.resBestFlavorIcon.innerHTML = Art.finishedBungeoppangSvg(bestFlavor, false);
    dom.resBestFlavor.textContent = `${labelMap[bestFlavor]} (${Math.max(0, bestCount)}개)`;
  }

  function renderDogamModal() {
    dom.dogamFoodGrid.innerHTML = DOGAM_BUNGEOPPANG.map((item) => {
      const unlocked = Boolean(state.dogam.foods[item.id]);
      let art = "";
      if (item.special === "raw") {
        art = Art.grillBungeoppangSvg({ state: "baking", flavor: "redbean", progress: 15 });
      } else if (item.special === "burnt") {
        art = Art.grillBungeoppangSvg({ state: "burnt", flavor: "redbean", progress: 100 });
      } else {
        art = Art.finishedBungeoppangSvg(item.flavor, item.perfect);
      }

      return `
      <div class="dogam-card ${unlocked ? "" : "is-locked"}">
        <div class="dogam-art">${art}</div>
        <div class="dogam-info">
          <strong>${item.name} ${unlocked ? "" : "(미발견)"}</strong>
          <span>${unlocked ? item.desc : "게임에서 직접 만들어 보면 해금됩니다!"}</span>
        </div>
      </div>`;
    }).join("");

    dom.dogamCustomerGrid.innerHTML = Art.CUSTOMER_CATALOG.map((c) => {
      const unlocked = Boolean(state.dogam.customers[c.id]);
      return `
      <div class="dogam-card ${unlocked ? "" : "is-locked"}">
        <div class="dogam-art">${Art.customerSvg(c.id, unlocked ? "happy" : "normal")}</div>
        <div class="dogam-info">
          <strong>${c.name} ${unlocked ? "" : "(미발견)"}</strong>
          <span>${unlocked ? c.desc : "영업 중 손님을 만나면 도감에 등록돼요!"}</span>
        </div>
      </div>`;
    }).join("");
  }

  // ==================== VFX POPUPS ====================
  function spawnPopupAtEl(el, text, kind = "good") {
    if (!el || !dom.vfxLayer) return;
    const stageRect = dom.vfxLayer.getBoundingClientRect();
    const targetRect = el.getBoundingClientRect();
    const x = targetRect.left - stageRect.left + targetRect.width / 2;
    const y = targetRect.top - stageRect.top + targetRect.height * 0.35;

    const div = document.createElement("div");
    div.className = `floating-popup floating-popup--${kind}`;
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    div.textContent = text;
    dom.vfxLayer.appendChild(div);
    setTimeout(() => div.remove(), 1000);
  }

  function spawnLevelUpBanner(newLevel) {
    const div = document.createElement("div");
    div.className = "level-up-banner";
    div.innerHTML = `LEVEL ${newLevel} UP!<small>영업 시간 +4초 보너스!</small>`;
    dom.vfxLayer.appendChild(div);
    setTimeout(() => div.remove(), 1800);
  }

  // ==================== INPUT BINDING ====================
  function bindEvents() {
    // Start Screen Buttons
    document.getElementById("btn-game-start").addEventListener("click", startNewGame);
    document.getElementById("btn-how-to-play").addEventListener("click", () => openModal(dom.modalHowto));
    document.getElementById("btn-encyclopedia").addEventListener("click", () => {
      renderDogamModal();
      openModal(dom.modalDogam);
    });

    ["btn-start-sfx", "btn-menu-sfx", "btn-hud-sfx"].forEach((id) => {
      document.getElementById(id).addEventListener("click", () => {
        Audio.toggle();
        syncSfxButtons();
        if (Audio.enabled) Audio.playClick();
      });
    });

    // Modal Closers
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        closeModal(document.getElementById(id));
      });
    });

    // HUD Controls
    document.getElementById("btn-hud-pause").addEventListener("click", pauseGame);
    document.getElementById("btn-hud-restart").addEventListener("click", () => {
      Audio.playClick();
      startNewGame();
    });

    // Pause Overlay Controls
    document.getElementById("btn-pause-resume").addEventListener("click", resumeGame);
    document.getElementById("btn-pause-restart").addEventListener("click", startNewGame);
    document.getElementById("btn-pause-home").addEventListener("click", returnToHome);

    // Result Screen Controls
    document.getElementById("btn-result-retry").addEventListener("click", startNewGame);
    document.getElementById("btn-result-home").addEventListener("click", returnToHome);

    // Ingredient Selection
    document.getElementById("ingredient-list").addEventListener("click", (e) => {
      const card = e.target.closest(".ingredient-card");
      if (!card) return;
      selectFlavor(card.dataset.flavor);
    });

    // Grill Grid Clicks
    dom.grillGrid.addEventListener("click", (e) => {
      const slotEl = e.target.closest("[data-grill-index]");
      if (!slotEl) return;
      handleGrillSlotClick(Number(slotEl.dataset.grillIndex));
    });

    // Bottom Dock Action Buttons
    dom.btnBatter.addEventListener("click", () => {
      if (state.running && !state.paused) pourBatterOnSlot(state.activeSlotIndex);
    });
    dom.btnFilling.addEventListener("click", () => {
      if (state.running && !state.paused) addFillingOnSlot(state.activeSlotIndex);
    });
    dom.btnTake.addEventListener("click", () => {
      if (state.running && !state.paused) takeOutFromSlot(state.activeSlotIndex);
    });
    dom.btnTrash.addEventListener("click", () => {
      if (state.running && !state.paused) discardSlot(state.activeSlotIndex);
    });

    // Display Tray Click + Pointer Drag
    dom.displayTray.addEventListener("click", (e) => {
      const trayEl = e.target.closest("[data-tray-index]");
      if (!trayEl) return;
      selectTraySlot(Number(trayEl.dataset.trayIndex));
    });

    dom.displayTray.addEventListener("pointerdown", (e) => {
      const trayEl = e.target.closest("[data-tray-index]");
      if (!trayEl) return;
      const idx = Number(trayEl.dataset.trayIndex);
      if (state.tray[idx]) {
        state.dragTrayIndex = idx;
      }
    });

    global.addEventListener("pointerup", (e) => {
      if (state.dragTrayIndex === null) return;
      const draggedIdx = state.dragTrayIndex;
      state.dragTrayIndex = null;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const custEl = under && under.closest ? under.closest("[data-customer-index]") : null;
      if (custEl) {
        const custIdx = Number(custEl.dataset.customerIndex);
        if (state.customers[custIdx]) {
          serveCustomer(custIdx, draggedIdx);
        }
      }
    });

    // Customer Clicks
    dom.customerSlots.addEventListener("click", (e) => {
      const custEl = e.target.closest("[data-customer-index]");
      if (!custEl) return;
      serveCustomer(Number(custEl.dataset.customerIndex));
    });

    // Keyboard Shortcuts
    global.addEventListener("keydown", (e) => {
      if (state.screen !== "game" || !state.running) return;
      if (e.key === "Escape") {
        if (state.paused) resumeGame();
        else pauseGame();
        return;
      }
      if (state.paused) return;

      if (e.key === "1") selectFlavor("redbean");
      else if (e.key === "2") selectFlavor("custard");
      else if (e.key === "3") selectFlavor("matcha");
      else if (["q", "Q"].includes(e.key)) handleGrillSlotClick(0);
      else if (["w", "W"].includes(e.key)) handleGrillSlotClick(1);
      else if (["e", "E"].includes(e.key)) handleGrillSlotClick(2);
      else if (["r", "R"].includes(e.key)) handleGrillSlotClick(3);
      else if (e.key === " ") {
        e.preventDefault();
        handleGrillSlotClick(state.activeSlotIndex);
      }
    });
  }

  // ==================== BOOT ====================
  function init() {
    cacheDom();
    loadDogam();
    hydrateStaticArt();
    initSnow();
    syncSfxButtons();
    bindEvents();
    showScreen("start");
    state.lastFrameTime = performance.now();
    global.requestAnimationFrame(tick);
  }

  // Expose safe debug/test hook for verification without altering gameplay
  global.__BUNGEOPPANG_DEBUG__ = {
    getState: () => state,
    setTimeLeft: (sec) => {
      state.timeLeft = sec;
    },
    addScore: (pts) => {
      state.score += pts;
      checkLevelUp();
      renderHud();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
