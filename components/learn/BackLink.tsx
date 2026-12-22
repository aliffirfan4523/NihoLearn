import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center self-start font-bold text-main underline underline-offset-4">
      {children}
    </Link>
  );
}
