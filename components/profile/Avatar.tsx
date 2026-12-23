import { PixelLayers } from "@/components/street/PixelLayers";
import type { PictureId } from "@/lib/profile/pictures";
import { personArt, type LookId } from "@/lib/street/people-art";
import { bigTama } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** Someone's face in a square, on the same lilac day and night so that dark hair stands out. Decorative: put the name in text beside it. */
export function Avatar({ picture, className }: { picture: LookId | PictureId; className?: string }) {
  const tama = picture === "tama";
  return (
    <svg aria-hidden viewBox={tama ? "-2 0 34 34" : "0 0 14 14"} shapeRendering="crispEdges" className={cn("px block aspect-square bg-[#C3ADF7]", className)}>
      <PixelLayers layers={(tama ? bigTama("look") : personArt(picture)).layers} />
    </svg>
  );
}
