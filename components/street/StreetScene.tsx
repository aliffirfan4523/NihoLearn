import { ShopDrawing } from "@/components/street/ShopDrawing";
import { WalkingTama } from "@/components/street/Tama";
import { shopStatus, type ShopProgress } from "@/lib/street/progress";

const SKY = 4;
const HEIGHT = SKY + 32;

const lines = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");

/** A stretch of street on squared paper. Purely a picture: put names and states in text beside it. */
export function StreetScene({
  shops,
  catAt,
  sun = false,
}: {
  shops: ShopProgress[];
  /** Where Tama walks, in squares from the left. Leave out for no cat. */
  catAt?: number;
  sun?: boolean;
}) {
  const width = shops.length * 26 + 2;
  const label = `Shops: ${shops.map((s) => `${s.shop.sign}, ${shopStatus(s)}`).join("; ")}`;
  const clouds = Math.ceil((width - 14) / 34);
  const petals = Math.max(3, Math.floor(width / 22));

  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${HEIGHT}`} className="street-scene">
      <rect width={width} height={HEIGHT} fill="var(--street-sky)" />
      <path
        d={lines(width / 2 + 1, (i) => `M${i * 2} 0V${HEIGHT}`) + lines(HEIGHT / 2 + 1, (i) => `M0 ${i * 2}H${width}`)}
        stroke="var(--street-grid)"
        strokeWidth={0.12}
      />
      {sun && <circle cx={width - 15} cy={SKY + 4} r={10} fill="var(--street-sun)" />}
      <g className="street-day">
        {Array.from({ length: clouds }, (_, i) => {
          const x = 6 + i * 34;
          const y = SKY - (i % 2 ? 0 : 1.5);
          const w = 10 + (i % 3) * 2;
          return (
            <path
              key={i}
              className="street-cloud"
              style={{ animationDelay: `${-i * 4}s` }}
              fill="#FFFFFF"
              d={`M${x} ${y}h${w}v2h-${w}zM${x + 2} ${y - 1.5}h${w - 5}v1.5h-${w - 5}z`}
            />
          );
        })}
      </g>
      {shops.map((s, i) => (
        <g key={s.shop.id} transform={`translate(${2 + i * 26} ${SKY})`}>
          <g data-shop={s.shop.id}>
            <ShopDrawing progress={s} />
          </g>
        </g>
      ))}
      <path fill="var(--street-road)" d={`M0 ${SKY + 27}h${width}v5h-${width}z`} />
      <path
        fill="var(--street-stones)"
        d={
          lines(Math.ceil(width / 6), (i) => `M${1 + i * 6} ${SKY + 28}h4v1h-4z`) +
          lines(Math.ceil(width / 6), (i) => `M${4 + i * 6} ${SKY + 30}h4v1h-4z`)
        }
      />
      {catAt !== undefined && (
        <g transform={`translate(${catAt} ${SKY + 20.5})`}>
          <WalkingTama />
        </g>
      )}
      <g className="street-day">
        {Array.from({ length: petals }, (_, i) => (
          <rect
            key={i}
            className="street-petal"
            style={{ animationDelay: `${-i * 1.7}s` }}
            x={(i * 17 + 9) % width}
            y={-1}
            width={1}
            height={1}
            fill={i % 2 ? "#AE98DC" : "#FFFFFF"}
          />
        ))}
      </g>
    </svg>
  );
}
