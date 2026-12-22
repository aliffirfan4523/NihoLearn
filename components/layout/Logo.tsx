/** The strokes of に, copied from lib/strokes so the menu doesn't load every letter. */
const NI = [
  "M24.53,22.75c1.25,1.5,1.62,3.75,1.12,6.38c-3,15.88-9,32.5-7.38,47.62c2.02,18.84,4.5,5.75,8.5-3.5",
  "M53.2,30.64c0.96,0.79,2.44,1.58,5.1,1.35c6.98-0.61,15.01-3.3,22.04-3.36c13.19-0.11,1.5,3.75-8.39,7.35",
  "M52.53,68c1.76,12.92,11.92,16.01,24.23,14.93c5.08-0.45,8.9-0.8,14.27-2.06",
];

/** The app's name with its に square. Takes its text colour from the parent. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl leading-none font-black">
      <svg aria-hidden viewBox="0 0 109 109" className="size-[34px] border-[1.5px] border-line bg-sheet">
        <g fill="none" stroke="var(--ink)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
          {NI.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
      NihoLearn
    </span>
  );
}
