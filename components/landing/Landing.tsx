import Link from "next/link";

// The signed-out home page.
export function Landing() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-4xl font-black text-ink">Write Japanese. Build your street.</h1>
      <p className="mt-4 text-lg text-muted">
        Learn kana by writing it, one stroke at a time.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/signup" className="rounded-[10px] bg-main px-6 py-3 font-bold text-on-main">
          Create a free account
        </Link>
        <Link href="/login" className="rounded-[10px] border-[1.5px] border-main px-6 py-3 font-bold text-ink">
          Log in
        </Link>
      </div>
    </main>
  );
}
