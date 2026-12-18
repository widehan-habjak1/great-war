/* ===================== 사운드 (WebAudio 합성) ===================== */
const Sound = (() => {
  let ctx = null, master = null, muted = false, noiseBuf = null;
  const last = {};
  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  function throttle(k, ms) {
    const t = performance.now();
    if (last[k] && t - last[k] < ms) return false;
    last[k] = t; return true;
  }
  function noise(dur, freq, q, vol, type = 'lowpass', decay = dur) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + decay);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.5, dur);
  }
  function tone(freq, dur, vol, type = 'sine', slide = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  return {
    init,
    toggle() { muted = !muted; return muted; },
    get muted() { return muted; },
    rifle(vol = 1) { if (throttle('r', 45)) noise(0.15, 1800, 0.8, 0.25 * vol, 'bandpass', 0.12); },
    mg(vol = 1) { if (throttle('m', 70)) noise(0.08, 1200, 1, 0.18 * vol, 'bandpass', 0.07); },
    boom(vol = 1) { if (throttle('b', 60)) { noise(1.2, 220, 0.7, 0.9 * vol, 'lowpass', 1.1); tone(70, 0.5, 0.5 * vol, 'sine', -40); } },
    small(vol = 1) { if (throttle('s', 60)) noise(0.5, 500, 0.8, 0.5 * vol, 'lowpass', 0.4); },
    whistle() { tone(2400, 0.25, 0.15, 'square', 200); setTimeout(() => tone(2400, 0.5, 0.15, 'square', -300), 280); },
    incoming() { if (throttle('i', 400)) tone(1400, 1.2, 0.08, 'sine', -900); },
    gas() { noise(2.5, 900, 0.5, 0.25, 'highpass', 2.4); },
    click() { tone(600, 0.06, 0.12, 'square'); },
    deny() { tone(160, 0.18, 0.15, 'sawtooth'); },
    capture(good) { if (good) { tone(523, 0.18, 0.15, 'triangle'); setTimeout(() => tone(784, 0.3, 0.15, 'triangle'), 150); } else { tone(392, 0.2, 0.15, 'triangle'); setTimeout(() => tone(262, 0.4, 0.15, 'triangle'), 170); } },
    heal() { if (throttle('h', 600)) tone(900, 0.1, 0.05, 'sine', 300); },
    engine() { if (throttle('e', 900)) noise(0.9, 120, 2, 0.12, 'lowpass', 0.9); }
  };
})();
