/** The point under a speech balloon, over its lower edge. Its text colour is the balloon's colour. */
export const Tail = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 8 5" shapeRendering="crispEdges" className={`absolute h-[15px] w-6 -translate-x-1/2 ${className}`}>
    <path fill="var(--edge)" d="M0 0h8v1h-1v1h-1v1h-1v2h-2v-2h-1v-1h-1v-1h-1z" />
    <path fill="currentColor" d="M1 0h6v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1z" />
  </svg>
);
