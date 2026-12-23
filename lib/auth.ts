import { createServerClient } from "@supabase/ssr";
import type { User } from "@prisma/client";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Server-side Supabase client that reads/writes cookies via @supabase/ssr.
export async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component, where cookies can't be set.
        }
      },
    },
  });
}

export type AuthedUser = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  provider: string;
  knowsKana: boolean;
  dailyVocabGoal: number;
  dailyGrammarGoal: number;
  japaneseLevel: string;
  profileCompleted: boolean;
  studyWay: string | null;
  purpose: string | null;
};

type Metadata = Record<string, unknown>;

function text(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function toAuthedUser(row: User): AuthedUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatarUrl,
    provider: row.provider,
    knowsKana: row.knowsKana,
    dailyVocabGoal: row.dailyVocabGoal,
    dailyGrammarGoal: row.dailyGrammarGoal,
    japaneseLevel: row.japaneseLevel,
    profileCompleted: row.profileCompleted,
    studyWay: row.studyWay,
    purpose: row.purpose,
  };
}

/**
 * What the visitor's access token says, or null when nobody is signed in.
 *
 * Identity comes only from an access token whose signature Supabase has
 * verified. Never read it from request headers or from an unverified cookie:
 * both can be written by anyone.
 */
const getClaims = cache(async () => {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : data.claims;
});

/** Whether anyone is signed in. Does not need the database, so the menu still works when that is down. */
export const isSignedIn = async () => (await getClaims()) !== null;

/** The signed-in user, or null. */
export const getCurrentUser = cache(async (): Promise<AuthedUser | null> => {
  const claims = await getClaims();
  if (!claims) return null;

  const metadata = (claims.user_metadata ?? {}) as Metadata;
  const identity = {
    email: text(claims.email) ?? "",
    name: text(metadata.full_name) ?? text(metadata.name),
    avatarUrl: text(metadata.avatar_url),
    provider: text((claims.app_metadata as Metadata | undefined)?.provider) ?? "email",
  };

  const existing = await prisma.user.findUnique({ where: { id: claims.sub } });
  if (existing) {
    // Keep the email in step with Supabase. Everything else belongs to the
    // learner once the row exists, so an old token can't undo their settings.
    if (identity.email && identity.email !== existing.email) {
      return toAuthedUser(
        await prisma.user.update({ where: { id: existing.id }, data: { email: identity.email } })
      );
    }
    return toAuthedUser(existing);
  }

  // A new account often opens several pages at once, and each of them gets here.
  // One creates the row and the others skip it. An upsert is not enough: it
  // looks first and then creates, so two at the same moment clash.
  await prisma.user.createMany({
    data: {
      id: claims.sub,
      ...identity,
      knowsKana: metadata.knows_kana === true,
      dailyVocabGoal: Number(metadata.daily_vocab_goal) || 5,
      dailyGrammarGoal: Number(metadata.daily_grammar_goal) || 2,
      japaneseLevel: text(metadata.japanese_level) ?? "Complete Beginner",
      profileCompleted: metadata.profile_completed === true,
    },
    skipDuplicates: true,
  });
  const created = await prisma.user.findUniqueOrThrow({ where: { id: claims.sub } });
  return toAuthedUser(created);
});

export async function requireUser(): Promise<AuthedUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const pathname = (await headers()).get("x-pathname") ?? "";
  if (!user.profileCompleted && pathname !== "/start" && !pathname.startsWith("/api/")) {
    redirect("/start");
  }
  return user;
}
