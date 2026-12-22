import { Button } from "@/components/ui/Button";

/** Previous and Next under a long list. */
export function Pages({ page, pages, link }: { page: number; pages: number; link: (page: number) => string }) {
  if (pages === 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      {page > 1 ? <Button variant="second" href={link(page - 1)}>Previous</Button> : <span />}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? <Button variant="second" href={link(page + 1)}>Next</Button> : <span />}
    </nav>
  );
}
