// thock.js: typing sounds for text boxes. Usage: const detach = thock(element, { body: 'plastic', volume: 1, vary: 1 });
(() => {
  // simple sounds are mostly one tone: [pitch in Hz, peak, length in seconds, wave, pitch bend]
  const bodies = {
    plastic:    [340, 0.45, 0.04,  'triangle', 1.4],
    deep:       [115, 0.7,  0.13,  'sine',     1.6],
    marble:     [270, 0.5,  0.06,  'sine',     1.8],
    bubble:     [260, 0.5,  0.08,  'sine',     0.5],
    typewriter: [210, 0.2,  0.035, 'square',   1.5]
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
  // what each switch does on press and release: [hit, delay in ms, gain]
  const switches = {
    linear:  { press: [['bottom', 0, 1]],                      release: [['top', 0, 0.6]] },
    tactile: { press: [['bump', 0, 0.5], ['bottom', 8, 0.9]],  release: [['bump', 0, 0.3], ['top', 6, 0.55]] },
    clicky:  { press: [['click', 0, 1], ['bottom', 10, 0.75]], release: [['click', 0, 0.5], ['top', 7, 0.45]] }
  };
  const bigKey = [['rattle', 9, 0.35], ['bottom', 15, 0.25], ['rattle', 18, 0.2]];  // stabilizers: ticks and a second thump

  let ctx, output, soft, noise;  // soft is output behind a lowpass

  // browsers only allow audio after a key press or tap, so set it up lazily
  function wake() {
    if (!ctx) {
      ctx = new AudioContext();
      output = ctx.createDynamicsCompressor();
      const gain = ctx.createGain();
      gain.gain.value = 1.8;
      output.connect(gain).connect(ctx.destination);
      soft = ctx.createBiquadFilter();
      soft.type = 'lowpass';
      soft.frequency.value = 2800;
      soft.connect(output);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      noise.getChannelData(0).forEach((_, i, samples) => { samples[i] = Math.random() * 2 - 1; });
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  // the building blocks: play a source that rises quickly and dies away, `at` says where and when
  function fade(source, { dest, t, attack }, peak, length) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(g).connect(dest);
  }

  function tone(at, freq, peak, length, wave = 'sine', bend = 1) {
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = freq;
    if (bend !== 1) {  // slide into the pitch
      o.frequency.setValueAtTime(freq * bend, at.t);
      o.frequency.exponentialRampToValueAtTime(freq, at.t + 0.015);
    }
    fade(o, at, peak, length);
    o.start(at.t);
    o.stop(at.t + length);
  }

  function tick(at, freq, q, peak, length, offset = Math.random() * 0.8) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    fade(s.connect(f), at, peak, length);
    s.start(at.t, offset);
    s.stop(at.t + length);
  }

  function playSoft([freq, peak, length, wave, bend], { dest, jitter, released, ...k }) {
    const at = { dest, t: ctx.currentTime + Math.max(0, jitter(1) - 1) * 0.012, attack: 0.002 };
    const pitch = k.pitch * jitter(0.07) * (released ? 1.5 : 1);
    const len = k.length * jitter(0.18);
    const vol = k.volume * jitter(0.18) * (released ? 0.3 : 1);
    tone(at, freq * pitch, peak * vol, length * len, wave, bend);                     // body
    tone(at, 410 * pitch * jitter(0.04), 0.18 * vol, 0.045 * len, 'sine', 1.5);       // case
    tick(at, 1500 * pitch * jitter(0.1), 0.9, 0.7 * vol, 0.022 * len);                // contact
  }

  // a fixed number from -1 to 1 for each key and layer, so every key keeps its own voice
  function voice(key, layer) {
    let h = layer + 1;
    for (const c of key) h = Math.imul(h ^ c.codePointAt(0), 0x9e3779b1) ^ (h >>> 15);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    return ((h ^ (h >>> 13)) >>> 0) / 0x7fffffff - 1;
  }

  function playSwitch({ press, release }, { dest, jitter, released, key, big, ...k }) {
    const pitch = k.pitch * (1 + 0.06 * voice(key, 0)) * jitter(0.01);
    const len = k.length * jitter(0.1);
    const vol = 0.7 * k.volume * jitter(0.15);  // 0.7 matches the loudness of the simple sounds
    const list = released ? release : press;
    for (const [hit, delay, gain] of big ? [...list, ...bigKey] : list) {
      const at = { dest, t: ctx.currentTime + delay * jitter(0.15) / 1000, attack: 0.0006 };
      const offset = Math.random() * 0.8;  // all layers of a hit share the same noise
      hits[hit].forEach(([freq, q, peak, length], i) => {
        const loud = peak * gain * vol * (1 + 0.3 * voice(key, i + 1));
        if (q) tick(at, freq * pitch, q, loud, length * len, offset);
        else tone(at, freq * pitch, loud, length * len);
      });
    }
  }

  function thock(el, options = {}) {
    // size < 1 is a bigger, deeper key; released is the softer upstroke
    function play({ size, key }, released = false) {
      // options are read on every press, so they can be changed while attached
      const { body = 'plastic', volume = 1, vary = 1, pitch = 1, length = 1, bright = 1, release = 1 } = options;
      const loud = volume * (released ? release : 1);
      if (loud <= 0) return;
      wake();

      const real = switches[body];
      let dest = real ? output : soft;
      if (bright !== 1) {  // turn everything above about 1 kHz up or down
        const shelf = ctx.createBiquadFilter();
        shelf.type = 'highshelf';
        shelf.frequency.value = 1000;
        shelf.gain.value = 9 * Math.log2(Math.max(bright, 0.1));
        shelf.connect(dest);
        dest = shelf;
      }
      const jitter = amount => 1 + (Math.random() * 2 - 1) * amount * vary;
      const press = { dest, jitter, released, key, big: size < 1, pitch: pitch * size, length: length / size, volume: loud };
      if (real) {
        press.volume /= Math.max(bright, 1) ** 1.3;  // switches are mostly treble, so keep extra treble from adding loudness
        playSwitch(real, press);
      } else playSoft(bodies[body] || bodies.plastic, press);
    }

    let code = '';           // the key going down; phone keyboards send none
    const held = new Map();  // keys that made a sound, so each release matches its press
    const on = {
      keydown: e => { code = e.code; wake(); },
      input: e => {
        const type = e.inputType;
        if (!type) return;  // not typing: a checkbox, a slider or a script
        const size = type.startsWith('delete') ? 0.85 : /LineBreak|Paragraph/.test(type) ? 0.78 : e.data === ' ' ? 0.7 : 1;
        // in password boxes all keys share one voice, so the sound does not give them away
        const key = e.target.type === 'password' ? '' : code || e.data || '';
        held.set(code, { size, key });
        play({ size, key });
      },
      keyup: e => {
        if (held.has(e.code)) play(held.get(e.code), true);
        held.delete(e.code);
      }
    };
    for (const k in on) el.addEventListener(k, on[k]);
    return () => { for (const k in on) el.removeEventListener(k, on[k]); };
  }

  thock.bodies = [...Object.keys(bodies), ...Object.keys(switches)];

  if (typeof module === 'object' && module.exports) module.exports = thock;
  else window.thock = thock;
})();
