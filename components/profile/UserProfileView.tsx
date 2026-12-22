"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Clock, Flame, PenTool, Settings } from "lucide-react";
import { ActivityGrid } from "@/components/progress/ActivityGrid";
import type { DayActivity } from "@/lib/activity";
import type { AuthedUser } from "@/lib/auth";
import type { LevelProgress } from "@/lib/services/level-progress";
import type { CalculatedUserStats } from "@/lib/stats-calc";

interface UserProfileViewProps {
  user: AuthedUser;
  activity: DayActivity[];
  levels: LevelProgress[];
  stats: CalculatedUserStats;
}

export function UserProfileView({ user, activity, levels, stats }: UserProfileViewProps) {
  const [jlptExpanded, setJlptExpanded] = useState(true);

  const initials = (user.name ?? user.email).slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Profile Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 shadow-xs dark:border-white/15 dark:bg-[#161B22]">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C84B31] text-xl font-bold text-white shadow-xs dark:bg-[#E85C40]">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#FAFAFA]">
              {user.name ?? user.email}
            </h1>
            <div className="mt-1 flex items-center gap-3 text-xs text-[#6B6B6B] dark:text-[#A0A0A0]">
              <span className="flex items-center gap-1.5">
                <Clock size={13} />
                <span>
                  {stats.totalStudiedMinutes >= 60
                    ? `${Math.floor(stats.totalStudiedMinutes / 60)}h ${stats.totalStudiedMinutes % 60}m`
                    : `${stats.totalStudiedMinutes}m`}{" "}
                  studied
                </span>
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/profile/settings"
          className="rounded-xl border border-black/10 bg-white p-3 text-[#6B6B6B] shadow-xs transition hover:bg-black/5 hover:text-[#1A1A1A] dark:border-white/15 dark:bg-[#161B22] dark:text-[#A0A0A0] dark:hover:bg-white/5 dark:hover:text-[#F0F4F8]"
          aria-label="Profile Settings"
        >
          <Settings size={20} />
        </Link>
      </div>

      {/* Activity Heatmap */}
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs dark:border-white/15 dark:bg-[#161B22] space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#A0A0A0]">Activity</h2>
        <ActivityGrid days={activity} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        {/* Streak */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 text-center shadow-xs dark:border-white/15 dark:bg-[#161B22]">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#A0A0A0]">
            Streak
          </div>
          <div className="mt-1 flex items-center justify-center gap-1 text-xl font-bold text-[#1A1A1A] dark:text-[#FAFAFA]">
            <span>{stats.streak}</span>
            {stats.streak > 0 && <Flame size={14} className="text-[#C84B31] dark:text-[#E85C40]" />}
            <span className="text-[10px] font-normal text-[#6B6B6B] dark:text-[#A0A0A0]">days</span>
          </div>
        </div>

        {/* Kanas Reviews */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 text-center shadow-xs dark:border-white/15 dark:bg-[#161B22]">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6B6B] dark:text-[#A0A0A0]">
            Kana
          </div>
          <div className="mt-1 flex items-center justify-center gap-1 text-xl font-bold text-[#1A1A1A] dark:text-[#FAFAFA]">
            <span>{stats.kanaAnswers}</span>
            <PenTool size={13} className="text-[#2D5F8A] dark:text-[#60A5FA]" />
          </div>
          <div className="text-[9px] text-[#6B6B6B] dark:text-[#A0A0A0]">answers</div>
        </div>
      </div>

      {/* JLPT Progress List */}
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs dark:border-white/15 dark:bg-[#161B22] space-y-4">
        <button
          type="button"
          onClick={() => setJlptExpanded(!jlptExpanded)}
          className="flex w-full items-center justify-between font-semibold text-sm text-[#1A1A1A] dark:text-[#F0F4F8]"
        >
          <span>JLPT Progress</span>
          {jlptExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {jlptExpanded && (
          <div className="space-y-4 border-t border-black/5 pt-4 text-xs dark:border-white/10">
            {levels.map((row) => {
              const total = row.vocabTotal + row.kanjiTotal + row.grammarTotal;
              const mastered = row.vocabMastered + row.kanjiMastered + row.grammarMastered;
              const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
              return (
                <div key={row.level} className="space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-[#1A1A1A] dark:text-[#FAFAFA]">
                    <span>{row.level}</span>
                    <span>
                      {mastered}/{total} items {percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                    <div className="h-full rounded-full bg-main" style={{ width: `${percent}%` }} />
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-4 text-muted">
                    <span>Vocabulary: {row.vocabMastered}/{row.vocabTotal}</span>
                    <span>Kanji: {row.kanjiMastered}/{row.kanjiTotal}</span>
                    {row.grammarTotal > 0 && <span>Grammar: {row.grammarMastered}/{row.grammarTotal}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
