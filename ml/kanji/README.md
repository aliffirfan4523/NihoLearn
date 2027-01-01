# Kanji reader

A small CNN that names any of NihoLearn's 2,136 handwritten kanji. It works like the
[kana reader](../kana/README.md) and shares its drawing code and Python packages.

## Train it

From the root of the project:

```bash
pip install -r ml/kana/requirements.txt
npx tsx ml/kanji/export-strokes.ts   # once: the app's own strokes
python ml/kanji/fonts.py             # once: downloads nine fonts
python ml/kanji/train.py --steps 20000 --bend 1.4   # 17 minutes on an RTX 4060
python ml/kana/shrink.py             # 7.3 MB to 1.9 MB
```

Nobody has to write thousands of kanji, because training makes its own:

- **Strokes** from [KanjiVG](https://kanjivg.tagaini.net) (Ulrich Apel, CC BY-SA 3.0),
  bent, tilted and joined differently every time. A busy kanji is bent less, or it
  could not be read any more.
- **Fonts**: nine handwriting fonts from Google Fonts (OFL).

This writes `public/models/kanji.onnx` and `public/models/kanji.json`. Pictures are
64 x 64, not 48 x 48 as for kana.

Build the Rust renderer in `ml/kana/render-rs` first if you train on a CPU.

## Score it

```bash
python ml/kanji/evaluate.py --tomoe path/to/handwriting-ja.xml
```

Tomoe (LGPL) has one real pen drawing of nearly every kanji. It is never trained on.
Choose between models with the "tune" half, which is the default, and use
`--half test` only once, for the final number. The model in the app got 99.8% of the
1,180 in the test half right on the first guess. Tomoe's writing is fairly neat, so
expect less from very messy writing.
