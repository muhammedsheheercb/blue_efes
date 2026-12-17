const PATH = "M22 118 C 110 8, 270 8, 378 104";

/** Dashed delivery route from the grill to your door, with a moving plate. */
export function RouteLine({
  still,
  from,
  to,
}: {
  still: boolean;
  from: string;
  to: string;
}) {
  return (
    <svg
      viewBox="0 0 400 150"
      className="w-full overflow-visible text-ink"
      aria-hidden
    >
      <path
        d={PATH}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
        className={still ? undefined : "route-dash"}
        strokeDasharray="8 6"
      />
      <circle cx="22" cy="118" r="9" fill="var(--color-ember)" />
      <circle
        cx="22"
        cy="118"
        r="15"
        fill="none"
        stroke="var(--color-ember)"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M378 84c-9 0-16 7-16 16 0 12 16 27 16 27s16-15 16-27c0-9-7-16-16-16Z"
        fill="currentColor"
      />
      <circle cx="378" cy="100" r="5.5" fill="var(--color-gold)" />
      {still ? null : (
        <g>
          <circle
            r="9"
            fill="#fffdf7"
            stroke="var(--color-gold-deep)"
            strokeWidth="1.5"
          />
          <circle r="4.5" fill="var(--color-navy)" />
          <animateMotion
            dur="4.2s"
            repeatCount="indefinite"
            path={PATH}
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="spline"
            keySplines="0.45 0 0.2 1"
          />
        </g>
      )}
      <text
        x="22"
        y="146"
        textAnchor="middle"
        className="fill-current text-[10px] font-medium uppercase tracking-[0.12em] opacity-70"
      >
        {from}
      </text>
      <text
        x="378"
        y="146"
        textAnchor="middle"
        className="fill-current text-[10px] font-medium uppercase tracking-[0.12em] opacity-70"
      >
        {to}
      </text>
    </svg>
  );
}
