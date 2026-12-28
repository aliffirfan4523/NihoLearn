import { Button } from "@/components/ui/Button";

/** After a typed answer that was not right: put a slip of the finger right, or let it count and move on. */
export function SlipButtons({ onRetry, onNext, next }: { onRetry: () => void; onNext: () => void; next: string }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="second" onClick={onRetry}>I mistyped</Button>
      <Button onClick={onNext}>{next}</Button>
    </div>
  );
}
