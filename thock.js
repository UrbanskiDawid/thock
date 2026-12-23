// thock.js: typing sounds for a text box. Usage: const detach = thock(element, { volume: 1, vary: 1 });
(() => {
  let ctx, out, noise;

  // browsers only allow audio after a key press or tap, so set it up lazily
  function wake() {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createBiquadFilter();
      out.type = 'lowpass';
      out.frequency.value = 2800;
      const comp = ctx.createDynamicsCompressor(), gain = ctx.createGain();
      gain.gain.value = 1.8;
      out.connect(comp).connect(gain).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  window.thock = (el, { volume = 1, vary = 1 } = {}) => {
    const jitter = a => 1 + (Math.random() * 2 - 1) * a * vary;

    // one keypress: size < 1 is a deeper key, release is the softer upstroke
    function play(size = 1, release = false) {
      if (volume <= 0) return;
      wake();
      const t = ctx.currentTime + Math.max(0, jitter(1) - 1) * 0.012;
      const pitch = size * jitter(0.07) * (release ? 1.5 : 1);
      const len = jitter(0.18) / size;
      const vol = volume * jitter(0.18) * (release ? 0.3 : 1);

      const env = (peak, length) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak * vol, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + length * len);
        g.connect(out);
        return g;
      };
      const tone = (type, freq, bend, peak, length) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq * bend, t);
        o.frequency.exponentialRampToValueAtTime(freq, t + 0.015);
        o.connect(env(peak, length));
        o.start(t);
        o.stop(t + length * len + 0.02);
      };

      tone('triangle', 340 * pitch, 1.4, 0.45, 0.04);              // plastic body
      tone('sine', 410 * pitch * jitter(0.04), 1.5, 0.18, 0.045);  // case

      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); // contact
      s.buffer = noise;
      f.type = 'bandpass';
      f.frequency.value = 1500 * pitch * jitter(0.1);
      f.Q.value = 0.9;
      s.connect(f).connect(env(0.7, 0.022));
      s.start(t, Math.random() * 0.8, 0.022 * len + 0.02);
    }

    let pressed = 0;  // size of the last key, so its release matches
    const on = {
      keydown: wake,
      input: e => {
        pressed = e.inputType.startsWith('delete') ? 0.85
                : /LineBreak|Paragraph/.test(e.inputType) ? 0.78
                : e.data === ' ' ? 0.7 : 1;
        play(pressed);
      },
      keyup: () => { if (pressed) play(pressed, true); pressed = 0; }
    };
    for (const k in on) el.addEventListener(k, on[k]);
    return () => { for (const k in on) el.removeEventListener(k, on[k]); };
  };
})();
