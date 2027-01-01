"use client";

import { useEffect, useState, type ReactNode } from "react";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { nextPoint } from "@/lib/learn/next-point";
import type { Marked } from "@/lib/learn/status";
import { cn } from "@/lib/utils";

export interface ListedPoint { id: string; title: string; meaning: string; mark: Marked; body: ReactNode }
export interface PointGroup { id: string; name: string; practise?: string; points: ListedPoint[] }

const toggled = (set: ReadonlySet<string>, id: string) => {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
};

/**
 * Grammar points folded to one line each, so finished ones take no room. The
 * next one to study starts open. With several groups, those fold as well.
 */
export function PointList({ groups, level, action, note }: { groups: PointGroup[]; level: string; /** Beside the button that goes to the next point. */ action?: ReactNode; /** Between the buttons and the list. */ note?: ReactNode }) {
  const [marks, setMarks] = useState<Record<string, Marked>>(() => Object.fromEntries(groups.flatMap((g) => g.points.map((p) => [p.id, p.mark]))));
  const points = groups.flatMap((group) => group.points.map((point) => ({ ...point, group: group.id, mark: marks[point.id] })));
  const next = nextPoint(points);
  const [openPoints, setOpenPoints] = useState<ReadonlySet<string>>(() => new Set(next && [next.id]));
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() => new Set([next?.group ?? groups[0].id]));
  /** Where to scroll once it is open. A new object each time, so the same place works twice. */
  const [target, setTarget] = useState<{ id: string; focus: boolean }>();
  const grouped = groups.length > 1;

  function goTo(id: string, close?: string) {
    const point = points.find((p) => p.id === id);
    if (!point && !groups.some((group) => group.id === id)) return;
    setOpenGroups((open) => new Set([...open, point?.group ?? id]));
    if (point) setOpenPoints((open) => new Set([...[...open].filter((other) => other !== close), id]));
    setTarget({ id, focus: close !== undefined });
  }

  useEffect(() => {
    if (!target) return;
    const place = document.getElementById(target.id);
    place?.scrollIntoView();
    if (target.focus) place?.querySelector("button")?.focus({ preventScroll: true });
  }, [target]);

  // A link to one point, such as /everyday#talk_teru, opens it.
  useEffect(() => {
    const follow = () => { if (location.hash) goTo(decodeURIComponent(location.hash.slice(1))); };
    follow();
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
    // goTo only reads which points and groups exist, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = (group: PointGroup) => (
    <div className="flex flex-col gap-4">
      {group.points.map((point) => {
        const open = openPoints.has(point.id);
        const mark = marks[point.id];
        const following = mark === "unlearned" ? undefined : nextPoint(points, point.id);
        const Heading = grouped ? "h3" : "h2";
        return (
          <article key={point.id} id={point.id} className="px scroll-mt-24 bg-sheet">
            <Heading>
              <button type="button" aria-expanded={open} onClick={() => setOpenPoints((set) => toggled(set, point.id))} className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-tint lg:px-6">
                <span className="min-w-0 flex-1">
                  <span lang="ja" className="block font-kana text-[22px] leading-tight font-semibold">{point.title}</span>
                  <span className="block leading-snug font-bold"><Ja>{point.meaning}</Ja></span>
                </span>
                {mark === "mastered" && <RedCircle label="Known" className="size-6 shrink-0" />}
                {mark === "reviewing" && <span className="px shrink-0 bg-start-soft px-2 py-0.5 text-sm font-bold">Learning</span>}
                <Arrow open={open} />
              </button>
            </Heading>
            <div hidden={!open} className="px-4 pt-1 pb-5 lg:px-6 lg:pb-7">
              {open && (
                <div className="flex flex-col gap-4">
                  {point.body}
                  <StatusPicker target={{ kind: "grammar", id: point.id, level }} name={point.title} initial={mark} onChange={(value) => setMarks((all) => ({ ...all, [point.id]: value }))} />
                  {following && (
                    <Button variant="second" className="self-start" onClick={() => goTo(following.id, point.id)}>
                      <span>Next: <span lang="ja">{following.title}</span></span>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col gap-3 sm:gap-6">
      <div className="flex flex-wrap items-center gap-4">
        {next && (
          <Button variant="start" onClick={() => goTo(next.id)}>
            <span>{points.some((point) => point.mark !== "unlearned") ? "Carry on" : "Start"}: <span lang="ja">{next.title}</span></span>
          </Button>
        )}
        {action}
      </div>
      {note}
      {!grouped && list(groups[0])}
      {grouped && groups.map((group) => {
        const open = openGroups.has(group.id);
        const known = group.points.filter((point) => marks[point.id] === "mastered").length;
        return (
          <section key={group.id} id={group.id} className="scroll-mt-24">
            <h2>
              <button type="button" aria-expanded={open} onClick={() => setOpenGroups((set) => toggled(set, group.id))} className={cn("px-key flex min-h-14 w-full items-center gap-3 px-4 pt-1.5 pb-3 text-left sm:min-h-16 sm:pt-2.5 sm:pb-4 lg:px-6", known === group.points.length ? "bg-gold text-cocoa" : "bg-tint text-ink")}>
                <span className="min-w-0 flex-1 font-sign text-[16px] leading-tight sm:text-xl lg:text-2xl">{group.name}</span>
                <span className="shrink-0 text-[14px] font-bold sm:text-[length:inherit]">{known} of {group.points.length} known</span>
                <Arrow open={open} />
              </button>
            </h2>
            {open && (
              <div className="flex flex-col gap-4 pt-4 pb-2">
                {list(group)}
                {group.practise && <Button variant="quiet" href={group.practise} small className="mx-[3px] self-start">Practise these</Button>}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Arrow({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 9 9" shapeRendering="crispEdges" className={cn("size-[18px] shrink-0", open && "rotate-180")}>
      <path fill="currentColor" d="M0 2h2v2h-2zM7 2h2v2h-2zM1 3h2v2h-2zM6 3h2v2h-2zM2 4h2v2h-2zM5 4h2v2h-2zM3 5h3v2h-3z" />
    </svg>
  );
}
