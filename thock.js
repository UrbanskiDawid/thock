// thock.js: typing sounds for a text box. Usage: const detach = thock(element, { body: 'plastic', volume: 1, vary: 1 });
(() => {
  let ctx, out, comp, noise;

  // browsers only allow audio after a key press or tap, so set it up lazily
  function wake() {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createBiquadFilter();
      out.type = 'lowpass';
      out.frequency.value = 2800;
      comp = ctx.createDynamicsCompressor();
      const gain = ctx.createGain();
      gain.gain.value = 1.8;
      out.connect(comp).connect(gain).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  // body presets: [wave, pitch in Hz, pitch bend, peak, length in seconds]
  const bodies = {
    plastic:    ['triangle', 340, 1.4,  0.45, 0.04],
    classic:    ['sine',     170, 1.5,  0.55, 0.09],
    deep:       ['sine',     115, 1.6,  0.7,  0.13],
    butter:     ['sine',     150, 1.15, 0.55, 0.12],
    marble:     ['sine',     270, 1.8,  0.5,  0.06],
    wood:       ['triangle', 230, 1.3,  0.55, 0.055],
    bubble:     ['sine',     260, 0.5,  0.5,  0.08],
    dome:       ['sine',     120, 1.05, 0.65, 0.05],
    ping:       ['sine',     560, 1.02, 0.25, 0.14],
    kick:       ['sine',     90,  3,    0.7,  0.14],
    typewriter: ['square',   210, 1.5,  0.2,  0.035]
  };

  // realistic switches are built from hits: layers of [Hz, Q, peak, length in seconds]
  // each layer is a short band of noise, or a sine if Q is 0
  // the last layer of bottom and top is a faint tail that outlasts the impact
  const hits = {
    bottom: [[110, 0, 0.2, 0.06], [480, 1.5, 1.5, 0.025], [1150, 2.5, 2, 0.017], [1950, 2.5, 2.4, 0.012],
             [3100, 2.5, 1.3, 0.008], [5200, 2, 0.6, 0.006], [7800, 2, 0.45, 0.004], [1100, 0.7, 0.12, 0.07]],
    top:    [[170, 0, 0.1, 0.04], [700, 1.5, 1.2, 0.018], [1500, 2.5, 2, 0.013], [2500, 2.5, 1.9, 0.009],
             [4300, 2.5, 0.8, 0.006], [7000, 2, 0.4, 0.004], [1400, 0.7, 0.1, 0.06]],
    click:  [[2700, 8, 2, 0.012], [3900, 9, 2.6, 0.014], [5700, 8, 1.8, 0.01], [7700, 6, 1, 0.007]],
    bump:   [[1600, 2, 0.5, 0.006], [2700, 2, 0.4, 0.005]],
    rattle: [[3700, 3, 0.5, 0.006], [6000, 3, 0.4, 0.005]]
  };
  // what each switch does on [press, release]: [hit, delay in ms, gain]
  const switches = {
    linear:  [[['bottom', 0, 1]],                       [['top', 0, 0.6]]],
    tactile: [[['bump', 0, 0.5], ['bottom', 8, 0.9]],   [['bump', 0, 0.3], ['top', 6, 0.55]]],
    clicky:  [[['click', 0, 1], ['bottom', 10, 0.75]],  [['click', 0, 0.5], ['top', 7, 0.45]]]
  };
  const bigKey = [['rattle', 9, 0.35], ['bottom', 15, 0.25], ['rattle', 18, 0.2]];  // stabilizers: ticks and a second thump

  // a fixed number from -1 to 1 for each key and layer, so every key keeps its own voice
  function voice(key, layer) {
    let h = layer + 1;
    for (const c of key) h = Math.imul(h ^ c.codePointAt(0), 0x9e3779b1) ^ (h >>> 15);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0) / 0x7fffffff - 1;
  }

  window.thock = (el, options = {}) => {
    const jitter = a => 1 + (Math.random() * 2 - 1) * a * (options.vary ?? 1);

    // one keypress on a realistic switch
    function strike([press, up], size, release, key, { volume, tune, length: stretch, dest }) {
      const pitch = tune * size * (1 + 0.06 * voice(key, 0)) * jitter(0.01);
      const len = stretch * jitter(0.1) / size;
      const vol = 0.7 * volume * jitter(0.15);  // 0.7 matches the loudness of the other bodies
      const list = release ? up : press;
      for (const [hit, delay, gain] of size < 1 ? [...list, ...bigKey] : list) {
        const t = ctx.currentTime + delay * jitter(0.15) / 1000;
        const s = ctx.createBufferSource();
        s.buffer = noise;
        s.loop = true;
        s.start(t, Math.random() * 0.8);
        s.stop(t + 0.1 * len);
        hits[hit].forEach(([freq, q, peak, length], i) => {
          const g = ctx.createGain(), end = t + length * len;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(peak * gain * vol * (1 + 0.3 * voice(key, i + 1)), t + 0.0006);
          g.gain.exponentialRampToValueAtTime(0.0001, end);
          g.gain.setValueAtTime(0, end);
          g.connect(dest);
          if (q) {
            const f = ctx.createBiquadFilter();
            f.type = 'bandpass';
            f.frequency.value = freq * pitch;
            f.Q.value = q;
            s.connect(f).connect(g);
          } else {
            const o = ctx.createOscillator();
            o.frequency.value = freq * pitch;
            o.connect(g);
            o.start(t);
            o.stop(end);
          }
        });
      }
    }

    // one keypress: size < 1 is a deeper key, release is the softer upstroke
    function play(size = 1, release = false, key = '') {
      // options are read on every press, so they can be changed while attached
      const { body = 'plastic', pitch: tune = 1, length: stretch = 1, bright = 1 } = options;
      const volume = (options.volume ?? 1) * (release ? options.release ?? 1 : 1);
      if (volume <= 0) return;
      wake();

      // realistic switches skip the lowpass; bright turns everything above about 1 kHz up or down
      let dest = switches[body] ? comp : out;
      if (bright !== 1) {
        const shelf = ctx.createBiquadFilter();
        shelf.type = 'highshelf';
        shelf.frequency.value = 1000;
        shelf.gain.value = 9 * Math.log2(Math.max(bright, 0.1));
        shelf.connect(dest);
        dest = shelf;
      }
      if (switches[body]) {
        const level = volume / Math.max(bright, 1) ** 1.3;  // they are mostly treble, so keep extra treble from adding loudness
        return strike(switches[body], size, release, key, { volume: level, tune, length: stretch, dest });
      }
      const t = ctx.currentTime + Math.max(0, jitter(1) - 1) * 0.012;
      const pitch = tune * size * jitter(0.07) * (release ? 1.5 : 1);
      const len = stretch * jitter(0.18) / size;
      const vol = volume * jitter(0.18) * (release ? 0.3 : 1);

      const env = (peak, length) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak * vol, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + length * len);
        g.connect(dest);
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

      const [wave, freq, bend, peak, length] = bodies[body] || bodies.plastic;
      tone(wave, freq * pitch, bend, peak, length);                // body
      tone('sine', 410 * pitch * jitter(0.04), 1.5, 0.18, 0.045);  // case

      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); // contact
      s.buffer = noise;
      f.type = 'bandpass';
      f.frequency.value = 1500 * pitch * jitter(0.1);
      f.Q.value = 0.9;
      s.connect(f).connect(env(0.7, 0.022));
      s.start(t, Math.random() * 0.8, 0.022 * len + 0.02);
    }

    let pressed = 0, key = '', code;  // size and name of the last key, so its release matches
    const on = {
      keydown: e => { code = e.code; wake(); },
      input: e => {
        pressed = e.inputType.startsWith('delete') ? 0.85
                : /LineBreak|Paragraph/.test(e.inputType) ? 0.78
                : e.data === ' ' ? 0.7 : 1;
        key = code || e.data || '';  // phone keyboards send no code
        play(pressed, false, key);
      },
      keyup: () => { if (pressed) play(pressed, true, key); pressed = 0; }
    };
    for (const k in on) el.addEventListener(k, on[k]);
    return () => { for (const k in on) el.removeEventListener(k, on[k]); };
  };

  window.thock.bodies = [...Object.keys(bodies), ...Object.keys(switches)];
})();
