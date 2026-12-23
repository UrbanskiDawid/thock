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

Open `index.html` to try every body type, with volume and variation sliders.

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

Body types (also listed in `thock.bodies`): `plastic`, `classic`, `deep`, `butter`, `marble`, `wood`, `bubble`, `dome`, `ping`, `kick`, `typewriter`.

Delete, space and line breaks sound deeper. Releasing a key plays a softer tick.

Browsers only allow audio after a key press, click or tap.

## Build

```sh
npm install
npm run build
```

## License

MIT
