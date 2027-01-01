import type { ReactNode } from "react";
import { TextPage } from "@/components/ui/TextPage";
import { SPEAKERS } from "@/lib/voices/cast";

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
          MIT licence. That project built on decks from tanos.co.uk by Jonathan Waller. The JLPT publishes no official word or kanji lists, so these levels are a guide, and a fluent
          speaker has not checked them yet.
        </p>
      </section>
      <section>
        <h2>Kanji and example words</h2>
        <p>
          Kanji meanings, readings and levels were prepared from the <Out href="https://github.com/AnchorI/jlpt-kanji-dictionary">JLPT Kanji Dictionary</Out> data set, under the
          MIT licence. The readings and meanings on the N4 to N1 kanji cards in the daily lesson come from KANJIDIC.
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
        <h2>Videos</h2>
        <p>
          The videos on the Watch page belong to their makers and play in YouTube&apos;s own player. Each one names its maker, whose
          Japanese and English subtitles appear under it. The word meanings come from JMdict and KANJIDIC (above), and the words are
          split with kuromoji.js (below). A maker who wants a video taken off can{" "}
          <Out href="https://github.com/aliffirfan4523/NihoLearn/issues">open an issue on GitHub</Out>.
        </p>
      </section>
      <section>
        <h2>Speaking</h2>
        <p>
          To check a reply you say, and to read text you paste, kanji are read with <Out href="https://github.com/sglkc/kuromoji.js">kuromoji.js</Out> (Apache License 2.0) and the IPADIC dictionary,
          copyright Nara Institute of Science and Technology, under its own <Out href="https://github.com/sglkc/kuromoji.js/blob/master/NOTICE.md">notice</Out>.
        </p>
      </section>
      <section>
        <h2>Reading your handwriting</h2>
        <p>
          Draw to look up uses two small models made for NihoLearn. They learned from the KanjiVG strokes above, from{" "}
          <Out href="https://github.com/brendenlake/omniglot">Omniglot</Out> by Lake, Salakhutdinov and Tenenbaum (2015) and{" "}
          <Out href="https://github.com/Orzelius/7500-unique-kana-images">7500 unique kana images</Out> by Orzelius, both under the MIT licence, and from open handwriting fonts on{" "}
          <Out href="https://fonts.google.com">Google Fonts</Out>. They run with <Out href="https://onnxruntime.ai">ONNX Runtime</Out> by Microsoft, under the MIT licence.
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
        <h2>Fonts</h2>
        <p>
          <Out href="https://github.com/fontworks-fonts/Klee">Klee One</Out>, copyright 2020 The Klee Project Authors, and{" "}
          <Out href="https://github.com/googlefonts/zen-kakugothic">Zen Kaku Gothic New</Out>, copyright 2022 The Zen Project Authors. Both are under the{" "}
          <Out href="https://openfontlicense.org">SIL Open Font License 1.1</Out>.
        </p>
      </section>
      <section>
        <h2>Meows</h2>
        <p>
          The cats on the street are real cats, recorded by lolamadeus, Wdfourtee, steffcaffrey, josepharaoh99, TRNGLE, skymary and freemaster2 on{" "}
          <Out href="https://freesound.org">Freesound</Out> and shared under <Out href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Out>. They were collected in{" "}
          <Out href="https://zenodo.org/records/4060432">FSD50K</Out>, and are trimmed and made louder here.
        </p>
      </section>
      <section>
        <h2>Songs</h2>
        <p>
          The songs of the stories are played by a computer, on instruments that real people recorded: the <Out href="https://github.com/sfzinstruments/SalamanderGrandPiano">Salamander Grand Piano</Out>{" "}
          by Alexander Holm and <Out href="https://github.com/nbrosowsky/tonejs-instruments">tonejs-instruments</Out> by Nicholaus Brosowsky, both under{" "}
          <Out href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</Out>, <Out href="https://versilian-studios.com/vsco-community/">VSCO 2 Community Edition</Out> by
          Versilian Studios, under <Out href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Out>, and{" "}
          <Out href="https://www.npmjs.com/package/soundfont-for-samplers">FluidR3 GM</Out> by Frank Wen, under the MIT licence. The recordings were cut, tuned and mixed here.
        </p>
        <p>
          The message in “Voicemail” is a computer voice, made with <Out href="https://github.com/Aratako/Irodori-TTS">Irodori-TTS</Out> by Aratako.
        </p>
      </section>
      <section>
        <h2>Voices</h2>
        <p>
          Letters, common words and sentences were recorded ahead of time with <Out href="https://voicevox.hiroshiba.jp">VOICEVOX</Out>, a free
          speech program. They are computer voices, made from the voices of real people:{" "}
          <span lang="ja">{SPEAKERS.map((speaker) => `VOICEVOX:${speaker}`).join("、")}</span>.
        </p>
        <p>
          The people on the street, and the narrator who reads the stories without a song, speak with <Out href="https://github.com/Aratako/Irodori-TTS">Irodori-TTS</Out> by Aratako, under the MIT licence. These are computer voices
          too. Each was made up from a written description, not copied from a person.
        </p>
        <p>
          Other words are read by a Japanese voice on your device. If it has none, the text of the word goes to an online voice from Google or Youdao. Nothing about you is
          sent with it.
        </p>
      </section>
    </TextPage>
  );
}
