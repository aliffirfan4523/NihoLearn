# Handwriting test

A standalone phone page that measures the stroke checker on real hands. It uses
the app's own code from `lib/strokes`, judges silently, and sends nothing
anywhere: the tester copies their result and passes it on.

`node tests/handwriting/build.mjs <output.html>` builds the page. Five testers,
one set each, cover all 92 basic kana. The pass mark is 95% of good strokes
accepted, and 95% of reversed and out-of-order strokes caught.
