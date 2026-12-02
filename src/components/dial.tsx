// The 12-week dial: sixty ticks on a slowly turning bezel, with an optional
// progress arc. Used behind the hero cards and in the closing band.

const R = 236;
const C = 2 * Math.PI * R;
const ticks = Array.from({ length: 60 }, (_, i) => ({
  angle: i * 6,
  major: i % 5 === 0,
}));

type Props = {
  progress?: number; // 0..1, draws the arc and its dot
  tone?: "ink" | "paper";
  className?: string;
  style?: React.CSSProperties;
};

export function Dial({ progress, tone = "ink", className = "", style }: Props) {
  const stroke = tone === "ink" ? "var(--color-ink)" : "var(--color-paper)";
  const angle = (progress ?? 0) * 2 * Math.PI - Math.PI / 2;

  return (
    <svg viewBox="0 0 560 560" aria-hidden="true" className={className} style={style}>
      <g className="spin">
        {ticks.map((t) => (
          <line
            key={t.angle}
            x1="280"
            y1={t.major ? 4 : 11}
            x2="280"
            y2="18"
            stroke={stroke}
            strokeOpacity={t.major ? 0.45 : 0.18}
            strokeWidth="1"
            transform={`rotate(${t.angle} 280 280)`}
          />
        ))}
      </g>
      <circle
        cx="280"
        cy="280"
        r={R}
        fill="none"
        stroke={tone === "ink" ? "var(--color-line)" : stroke}
        strokeOpacity={tone === "ink" ? 1 : 0.5}
      />
      {progress !== undefined && (
        <>
          <circle
            cx="280"
            cy="280"
            r={R}
            fill="none"
            stroke={tone === "ink" ? "var(--color-pine)" : stroke}
            strokeWidth={tone === "ink" ? 1.5 : 2.5}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            transform="rotate(-90 280 280)"
          />
          <circle cx={280 + R * Math.cos(angle)} cy={280 + R * Math.sin(angle)} r={tone === "ink" ? 5 : 7} fill={tone === "ink" ? "var(--color-pine)" : stroke} />
        </>
      )}
    </svg>
  );
}
