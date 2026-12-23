# thock

**Make any text box go thock.** [**Try it live →**](https://urbanskidawid.github.io/thock/)

Mechanical keyboard sounds for your web page. 1.9 kB gzipped, no dependencies, no audio files: every sound is synthesized with the Web Audio API and varies slightly, like real typing.

## Quick start

Paste this at the end of your page and start typing:

```html
<script src="https://urbanskidawid.github.io/thock/thock.min.js"></script>
<script>
  thock(document);  // every text box on the page
</script>
```

Or install it with `npm install thock`:

```js
import thock from 'thock';

thock(document.querySelector('textarea'));
```

The [demo](https://urbanskidawid.github.io/thock/) lets you try every sound and setting, and gives you the code to copy.

## Examples

```js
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

`thock(element, options)` attaches the sound to a text box, or to every text box inside an element or `document`, including ones added later. It returns a function that detaches it.

| Option   | Default | Meaning                              |
|----------|---------|--------------------------------------|
| `body`   | `'plastic'` | Sound type, see below            |
| `volume` | `1`     | Loudness; `0` mutes                  |
| `vary`   | `1`     | Amount of random variation; `0` off  |
| `pitch`  | `1`     | Higher or lower; `2` is an octave up |
| `length` | `1`     | How long each sound rings            |
| `bright` | `1`     | More or less treble                  |
| `release` | `1`    | Loudness of the key-up; `0` off      |

Every option works with every body type. Options are read on every key press, so you can change the object you passed in at any time.

Body types (also listed in `thock.bodies`):

- Simple: `plastic`, `deep`, `marble`, `bubble`, `typewriter`.
- Realistic switches: `linear`, `tactile`, `clicky`. These also give every key its own voice, so the same key always sounds alike. In password boxes all letters share one voice, so the sound does not give them away.

Delete, space and line breaks sound deeper. Releasing a key plays a softer tick.

Browsers only allow audio after a key press, click or tap.

## Build

```sh
npm install
npm run build
```

## License

MIT
