# Kana reader

A small CNN that names any handwritten hiragana or katakana (142 letters). It is
trained here, exported to ONNX, and runs in the learner's browser. Drawings stay
on their device.

## Train it

Install PyTorch with the CUDA command from https://pytorch.org, then from the
root of the project:

```bash
pip install -r ml/kana/requirements.txt
python ml/kana/photos.py    # once: collects real handwriting
python ml/kana/train.py
```

Half of every batch is drawn from the app's strokes and half is real handwriting:

- **Handwriting fonts**: 7,504 pictures (MIT) and eleven Google Fonts (OFL).
  `photos.py` downloads them.
- **[Omniglot](https://github.com/brendenlake/omniglot)** (MIT): 20 people's pen
  strokes for the basic kana. Downloaded too. Training also bends these strokes and
  mixes them between people, so that 16 people's writing becomes many more styles.
  Please credit Lake, Salakhutdinov and Tenenbaum (2015), "Human-level concept
  learning through probabilistic program induction".
- **[ETL Character Database](http://etlcdb.db.aist.go.jp/obtaining-etl-character-database)**,
  scans of thousands of people. The site did not open in December 2026. If it
  comes back, register there, then unzip ETL1, ETL4, ETL5,
  ETL6, ETL7, ETL8G and ETL9G into `ml/kana/etl/` and run `photos.py` again.
  It is free for **non-commercial use only**, must not be passed on, and asks to
  be cited as "ETL Character Database". Ask AIST before NihoLearn ever earns money
  with a model trained on it. Git ignores the files, so they stay on your computer.

On a GPU, train a bigger model for longer (about 18 minutes on an RTX 4060):

```bash
python ml/kana/train.py --width 32 --steps 12000 --batch 512
```

Optional: draw the training letters in Rust, on every CPU core, instead of in
PyTorch. `train.py` uses it as soon as it is built, and the pictures are the same:

```bash
cargo build --release --manifest-path ml/kana/render-rs/Cargo.toml
python ml/kana/rust.py     # checks it against Python
```

Out of GPU memory? Add `--batch 128`. This writes `public/models/kana.onnx` and
`public/models/kana.json`, and checks that the ONNX file answers like PyTorch.

Then make it four times smaller, with the same scores:

```bash
python ml/kana/shrink.py
```

## Try it on a phone

```bash
node ml/kana/try/build.mjs kana-test.html
```

One file with everything inside. Open it on any phone or computer.

## Score it on real handwriting

`photos.py` keeps 4 of Omniglot's 20 people and one font in ten out of training. These two
sets are never trained on at all:

- https://github.com/inoueMashuu/hiragana-dataset (photos of 50 hiragana, 20 each)
- https://github.com/tegaki/tegaki, `tegaki-models/data/train/japanese/handwriting-ja.xml` (pen strokes)

```bash
python ml/kana/evaluate.py --kept-out --photos path/to/hiragana_images --half test --tomoe path/to/handwriting-ja.xml
```

Use `--half tune` while changing things, and `--half test` only for the number
you report. Tuning on the test half makes that number meaningless.

## Use it in the app

```ts
const reader = await loadRecogniser();           // lib/recognise/reader.ts
const guesses = await reader.guess(strokes, "hiragana");
```

`loadAnyRecogniser()` reads kana and kanji together, as on `/draw`. Load either only on a
page where people draw: the runtime is about 4 MB to download. Raise `VERSION` in
`reader.ts` when a file in `public/models` changes, or devices keep the old one.

## Files

| File | Job |
|---|---|
| `export-strokes.ts` | the app's strokes → `strokes.json` |
| `data.py` | makes messy handwriting from them |
| `photos.py` | real handwriting → `photos.npz` and `people.npz` |
| `model.py`, `train.py` | the model, training, ONNX export |
| `render-rs/`, `rust.py` | the Rust renderer, and Python's way in |
| `shrink.py` | 32-bit weights → 8-bit, for kana and kanji |
| `evaluate.py` | scores on real handwriting |
| `write-fixture.py` | test data proving the browser draws like Python |
| `try/` | the one-file test page |

The drawing sum lives in `data.py`, `render-rs/src/lib.rs` and
`lib/recognise/render.ts`, and must stay identical. After changing it, run
`python ml/kana/rust.py`, `python ml/kana/write-fixture.py` and
`npx vitest run lib/recognise`.
