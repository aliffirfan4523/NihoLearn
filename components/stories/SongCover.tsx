import { SONG_COVERS } from "@/lib/stories/covers";

/** The drawn cover of a story's song. It fills the frame around it. `titled` has its title on it too where the page is wide enough to frame it whole. */
export function SongCover({ file, titled = false }: { file: string; titled?: boolean }) {
  const { label, focus } = SONG_COVERS[file];
  return (
    <picture>
      {titled && <source media="(width >= 64rem)" srcSet={`/music/covers/${file}.webp`} />}
      <img
        src={`/music/covers/${file}-plain.webp`}
        alt={label}
        width={560}
        height={560}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
        style={{ objectPosition: `${focus} 50%` }}
      />
    </picture>
  );
}
