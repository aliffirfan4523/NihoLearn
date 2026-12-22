"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { BigTama } from "@/components/street/BigTama";
import { TamaAsks } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { FlowerMark } from "@/components/ui/Marks";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { playJapaneseAudio } from "@/lib/audio";
import { useStudyTimer } from "@/lib/use-study-timer";

export interface SpokenLine {
  japanese: string;
  /** In kana, for the voice and for reading along. */
  reading: string;
  english: string;
  speaker?: string;
}

/** Listen, say it, and hear yourself next to the example. Nothing is graded and nothing is uploaded. */
export function RepeatAfterMe({ title, lines }: { title: string; lines: SpokenLine[] }) {
  const studiedMinutes = useStudyTimer();
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const line = lines[index];

  useEffect(() => {
    if (index > 0) heading.current?.focus();
  }, [index]);

  if (!line) {
    return (
      <section className="flex max-w-[560px] flex-col items-start gap-5">
        <div className="flex items-end gap-4"><BigTama pose="happy" className="w-32" /><FlowerMark label="Finished" animate className="size-24" /></div>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
          You said all {lines.length} lines of {title}
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button href="/practice/shadowing">Pick another</Button>
          <Button variant="second" onClick={() => setIndex(0)}>
            Say it again
          </Button>
        </div>
      </section>
    );
  }

  function next() {
    if (index + 1 === lines.length) logPractice({ activity: "shadowing", minutes: studiedMinutes(), total: lines.length });
    setIndex(index + 1);
  }

  return (
    <div data-play className="flex max-w-[640px] flex-col gap-6 playing:gap-3.5">
      <ProgressBar ride label="Line" value={index + 1} total={lines.length} />
      <TamaAsks>
        {line.speaker && <p className="font-bold">{line.speaker}</p>}
        <h2 ref={heading} tabIndex={-1} lang="ja" className="font-kana text-[26px] leading-snug font-semibold outline-none">
          {line.japanese}
        </h2>
        {line.reading !== line.japanese && (
          <p lang="ja" className="font-kana text-xl font-semibold text-muted">
            {line.reading}
          </p>
        )}
        <p className="text-[17px]">{line.english}</p>
      </TamaAsks>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => playJapaneseAudio(line.reading)}>Listen</Button>
        <Button variant="second" onClick={() => playJapaneseAudio(line.reading, { rate: 0.6 })}>
          Listen slowly
        </Button>
      </div>
      <Recorder key={index} />
      <ActionBar><Button onClick={next} variant="second" full>
        {index + 1 === lines.length ? "Finish" : "Next line"}
      </Button></ActionBar>
    </div>
  );
}

type RecorderState = "idle" | "recording" | "refused" | "unsupported";

function Recorder() {
  const [state, setState] = useState<RecorderState>("idle");
  const [recording, setRecording] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);
  useEffect(() => () => void (recording && URL.revokeObjectURL(recording)), [recording]);

  async function start() {
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") return setState("unsupported");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setState("refused");
    }
    const stopMicrophone = () => stream.getTracks().forEach((track) => track.stop());
    if (!mounted.current) return stopMicrophone();

    const parts: Blob[] = [];
    const current = new MediaRecorder(stream);
    current.ondataavailable = (event) => parts.push(event.data);
    current.onstop = () => {
      stopMicrophone();
      if (!mounted.current) return;
      setRecording(URL.createObjectURL(new Blob(parts, { type: current.mimeType })));
      setState("idle");
    };
    recorder.current = current;
    current.start();
    setState("recording");
  }

  return (
    <section aria-labelledby="your-turn" className="flex flex-col px gap-3 bg-sheet p-5 playing:p-4">
      <h3 id="your-turn" className="text-xl font-bold">
        Your turn
      </h3>
      <p>Say it along with the voice, or record yourself and compare. The recording stays on this device and is gone when you move on.</p>
      <div className="flex flex-wrap items-center gap-3">
        {state === "recording" ? (
          <Button onClick={() => recorder.current?.stop()}>Stop recording</Button>
        ) : (
          <Button variant="second" onClick={start}>
            {recording ? "Record again" : "Record yourself"}
          </Button>
        )}
        {recording && state !== "recording" && <audio controls src={recording} aria-label="Your recording" className="h-12 max-w-full" />}
      </div>
      <p role="status">
        {state === "recording" && "Recording. Say the line, then stop."}
        {state === "refused" && "The microphone is blocked. Allow it for this site in your browser, then try again."}
        {state === "unsupported" && "This browser cannot record. You can still listen and say it aloud."}
      </p>
    </section>
  );
}
