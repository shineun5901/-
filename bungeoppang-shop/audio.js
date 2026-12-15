/**
 * Web Audio API Retro Flash Sound Engine for 따끈따끈 붕어빵 가게
 * Synthesizes all sound effects cleanly without external audio dependencies.
 */
(function (global) {
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.lastSizzleAt = 0;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(value) {
      this.enabled = Boolean(value);
      if (this.enabled) {
        this.ensureContext();
      }
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    playTone({ freq = 440, endFreq = null, type = "triangle", duration = 0.12, gain = 0.16, delay = 0 }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playNoise({ duration = 0.2, filterFreq = 1800, filterType = "bandpass", gain = 0.08, delay = 0 }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.4;

      const amp = ctx.createGain();
      const now = ctx.currentTime + delay;
      amp.gain.setValueAtTime(0.001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

      source.connect(filter);
      filter.connect(amp);
      amp.connect(ctx.destination);

      source.start(now);
      source.stop(now + duration + 0.02);
    }

    // 8. 버튼 클릭 소리
    playClick() {
      this.playTone({ freq: 620, endFreq: 860, type: "sine", duration: 0.055, gain: 0.12 });
    }

    // 1. 게임 시작 효과음
    playStart() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone({ freq: n, type: "triangle", duration: 0.14, gain: 0.16, delay: idx * 0.075 });
      });
    }

    // 2. 반죽을 붓는 소리
    playPour() {
      this.playTone({ freq: 310, endFreq: 520, type: "sine", duration: 0.16, gain: 0.13 });
      this.playNoise({ duration: 0.14, filterFreq: 900, filterType: "lowpass", gain: 0.05, delay: 0.02 });
    }

    // 앙금 넣는 쏙 소리
    playFilling() {
      this.playTone({ freq: 440, endFreq: 680, type: "triangle", duration: 0.1, gain: 0.14 });
      this.playTone({ freq: 680, endFreq: 760, type: "sine", duration: 0.07, gain: 0.1, delay: 0.06 });
    }

    // 3. 붕어빵이 구워지는 소리
    playSizzle(force = false) {
      const nowMs = Date.now();
      if (!force && nowMs - this.lastSizzleAt < 750) return;
      this.lastSizzleAt = nowMs;
      this.playNoise({ duration: 0.22, filterFreq: 3200, filterType: "highpass", gain: 0.045 });
    }

    // 4. 붕어빵 완성 효과음
    playComplete(isPerfect = false) {
      if (isPerfect) {
        [783.99, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
          this.playTone({ freq, type: "sine", duration: 0.18, gain: 0.15, delay: i * 0.05 });
        });
      } else {
        this.playTone({ freq: 659.25, type: "triangle", duration: 0.11, gain: 0.14 });
        this.playTone({ freq: 880, type: "triangle", duration: 0.16, gain: 0.14, delay: 0.07 });
      }
    }

    // 5. 손님이 등장하는 소리 (귀여운 가게 종소리)
    playCustomerEnter(isVip = false) {
      if (isVip) {
        [880, 1108.73, 1318.51].forEach((f, i) => {
          this.playTone({ freq: f, type: "sine", duration: 0.16, gain: 0.13, delay: i * 0.06 });
        });
      } else {
        this.playTone({ freq: 987.77, type: "sine", duration: 0.13, gain: 0.11 });
        this.playTone({ freq: 1318.51, type: "sine", duration: 0.18, gain: 0.11, delay: 0.08 });
      }
    }

    // 6. 주문 성공 효과음
    playSuccess(combo = 1) {
      const boost = Math.min(combo - 1, 6) * 45;
      this.playTone({ freq: 587.33 + boost, type: "triangle", duration: 0.09, gain: 0.16 });
      this.playTone({ freq: 880 + boost, type: "triangle", duration: 0.15, gain: 0.17, delay: 0.065 });
      this.playTone({ freq: 1174.66 + boost, type: "sine", duration: 0.2, gain: 0.13, delay: 0.13 });
    }

    // 7. 실패 효과음
    playFail() {
      this.playTone({ freq: 300, endFreq: 190, type: "sawtooth", duration: 0.18, gain: 0.11 });
      this.playTone({ freq: 210, endFreq: 130, type: "sawtooth", duration: 0.24, gain: 0.11, delay: 0.14 });
    }

    // 탄 붕어빵 경고음
    playBurn() {
      this.playNoise({ duration: 0.25, filterFreq: 1100, filterType: "bandpass", gain: 0.08 });
      this.playTone({ freq: 240, endFreq: 140, type: "square", duration: 0.18, gain: 0.08 });
    }

    // 레벨업 축하음
    playLevelUp() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
        this.playTone({ freq, type: "triangle", duration: 0.16, gain: 0.16, delay: i * 0.06 });
      });
    }
  }

  global.BungeoppangAudio = new SoundEngine();
})(window);
