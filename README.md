# thock

Tiny mechanical keyboard sounds for text boxes. The sound is synthesized with the Web Audio API, so there are no audio files and no dependencies. Every keypress varies slightly in pitch, length, volume and delay.

## Use

```html
<textarea id="box"></textarea>
<script src="thock.min.js"></script>
<script>
  const detach = thock(document.getElementById('box'));
</script>
```

Open `index.html` to try it.

## API

`thock(element, options)` attaches the sound to a `textarea` or text `input` and returns a function that detaches it.

| Option   | Default | Meaning                              |
|----------|---------|--------------------------------------|
| `volume` | `1`     | Loudness; `0` mutes                  |
| `vary`   | `1`     | Amount of random variation; `0` off  |

Delete, space and line breaks sound deeper. Releasing a key plays a softer tick.

Browsers only allow audio after a key press, click or tap.

## Build

```sh
npm install
npm run build
```

## License

MIT
