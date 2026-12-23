# thock

**Make any text box go thock.** [**Try it live →**](https://urbanskidawid.github.io/thock/)

The sound is synthesized with the Web Audio API, so there are no audio files and no dependencies. Every keypress varies slightly in pitch, length, volume and delay.

## Use

```html
<textarea id="box"></textarea>
<script src="thock.min.js"></script>
<script>
  const detach = thock(document.getElementById('box'));
</script>
```

Open `index.html` to try every body type, with sliders for every setting.

## Examples

```js
// every input and textarea on the page
document.querySelectorAll('input, textarea').forEach(el => thock(el));

// quiet and consistent, for the office
thock(el, { volume: 0.3, vary: 0.3 });

// chaos mode
thock(el, { vary: 3 });

// a different sound
thock(el, { body: 'marble' });

// customise it: deeper, longer and softer
thock(el, { body: 'linear', pitch: 0.8, length: 1.4, bright: 0.6 });

// turn it off again
const detach = thock(el);
detach();
```

## API

`thock(element, options)` attaches the sound to a `textarea` or text `input` and returns a function that detaches it.

| Option   | Default | Meaning                              |
|----------|---------|--------------------------------------|
| `body`   | `'plastic'` | Sound type, see below            |
| `volume` | `1`     | Loudness; `0` mutes                  |
| `vary`   | `1`     | Amount of random variation; `0` off  |
| `pitch`  | `1`     | Higher or lower; `2` is an octave up |
| `length` | `1`     | How long each sound rings            |
| `bright` | `1`     | More or less treble                  |
| `release` | `1`    | Loudness of the key-up; `0` off      |

Every option works with every body type.

Body types (also listed in `thock.bodies`): `plastic`, `classic`, `deep`, `butter`, `marble`, `wood`, `bubble`, `dome`, `ping`, `kick`, `typewriter`.

Realistic switches: `linear`, `tactile`, `clicky`. These also give every key its own voice, so the same key always sounds alike.

Delete, space and line breaks sound deeper. Releasing a key plays a softer tick.

Browsers only allow audio after a key press, click or tap.

## Build

```sh
npm install
npm run build
```

## License

MIT
