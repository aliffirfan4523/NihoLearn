import type { ReactNode } from "react";
import { TextPage } from "@/components/ui/TextPage";

export const metadata = {
  title: "Sources and licences | NihoLearn",
  description: "Where the strokes, words, kanji, fonts and voices in NihoLearn come from.",
};

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

export default function SourcesPage() {
  return (
    <TextPage title="Sources and licences" intro="NihoLearn stands on work that other people share. Thank you to all of them.">
      <section>
        <h2>Strokes</h2>
        <p>
          The shape, order and direction of every stroke come from <Out href="https://kanjivg.tagaini.net">KanjiVG</Out>, copyright Ulrich Apel, under{" "}
          <Out href="https://creativecommons.org/licenses/by-sa/3.0/">Creative Commons Attribution-ShareAlike 3.0</Out>. We kept only the lines and rounded their
          numbers. Our versions of the files are under the same licence and are in the project&apos;s{" "}
          <Out href="https://github.com/aliffirfan4523/NihoLearn">public code</Out>.
        </p>
      </section>
      <section>
        <h2>Words</h2>
        <p>
          The JLPT word lists come from <Out href="https://github.com/jamsinclair/open-anki-jlpt-decks">Open Anki JLPT Decks</Out> by Jam Sinclair and contributors, under the
          MIT licence. That project built on decks from tanos.co.uk by Jonathan Waller.
        </p>
      </section>
      <section>
        <h2>Kanji and example words</h2>
        <p>
          Kanji meanings, readings and levels were prepared from the <Out href="https://github.com/AnchorI/jlpt-kanji-dictionary">JLPT Kanji Dictionary</Out> data set, under the
          MIT licence.
        </p>
        <p>
          Dictionary entries of this kind go back to the{" "}
          <Out href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">JMdict/EDICT</Out> and{" "}
          <Out href="https://www.edrdg.org/wiki/index.php/KANJIDIC_Project">KANJIDIC</Out> dictionary files. These files are the property of the Electronic Dictionary Research
          and Development Group, and are used in conformance with the Group&apos;s{" "}
          <Out href="https://www.edrdg.org/edrdg/license.html">licence</Out>, Creative Commons Attribution-ShareAlike 4.0.
        </p>
      </section>
      <section>
        <h2>JLPT levels</h2>
        <p>
          The organisers of the JLPT publish no official word or kanji lists. The levels here are other people&apos;s best estimates. NihoLearn has no connection to the
          organisers of the test.
        </p>
      </section>
      <section>
        <h2>Exam practice</h2>
        <p>
          The exam questions and grammar lessons were written for NihoLearn. None are copied from past papers. The test times and the number of questions in each section were checked in December 2026 in the{" "}
          <Out href="https://sydney.jpf.go.jp/jpf/jpfmedia/JLPT_December_2026_Australia_Test_Guide.pdf">December 2026 JLPT guide</Out> of the Japan Foundation, on the{" "}
          <Out href="https://nat-test.jp/en/level.html">NAT-TEST</Out> site and on the <Out href="https://www.jpf.go.jp/jft-basic/e/about/index.html">JFT-Basic</Out> site.
        </p>
        <p>
          The listening recordings were made with <Out href="https://github.com/hexgrad/kokoro">Kokoro</Out>, a computer voice under the Apache License 2.0.
        </p>
      </section>
      <section>
        <h2>Fonts</h2>
        <p>
          <Out href="https://github.com/fontworks-fonts/Klee">Klee One</Out>, copyright 2020 The Klee Project Authors, and{" "}
          <Out href="https://github.com/googlefonts/zen-kakugothic">Zen Kaku Gothic New</Out>, copyright 2022 The Zen Project Authors. Both are under the{" "}
          <Out href="https://openfontlicense.org">SIL Open Font License 1.1</Out>.
        </p>
      </section>
      <section>
        <h2>Voices</h2>
        <p>
          Words are read aloud by a Japanese voice on your device. If it has none, the text of the word goes to an online voice from Google or Youdao. Nothing about you is
          sent with it.
        </p>
      </section>
    </TextPage>
  );
}
