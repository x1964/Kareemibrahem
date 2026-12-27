import { clsx } from "clsx";

/**
 * Green ringing handset with grey ring waves, mirroring the phone icon in the
 * reference video. Sized by the caller (height in `em`, width auto).
 */
export function RingingPhone({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      aria-hidden="true"
      focusable="false"
      className={clsx("ringing-phone overflow-visible", className)}
    >
      <g
        fill="none"
        stroke="#a8b0ba"
        strokeWidth="3.2"
        strokeLinecap="round"
      >
        <path
          className="ringing-phone-arc"
          style={{ animationDelay: "0s" }}
          d="M13 15 C 2 21 2 35 13 41"
        />
        <path
          className="ringing-phone-arc"
          style={{ animationDelay: ".28s" }}
          d="M20 19 C 14 22 14 34 20 37"
        />
        <path
          className="ringing-phone-arc"
          style={{ animationDelay: ".14s" }}
          d="M67 15 C 78 21 78 35 67 41"
        />
        <path
          className="ringing-phone-arc"
          style={{ animationDelay: ".42s" }}
          d="M60 19 C 66 22 66 34 60 37"
        />
      </g>
      <path
        fill="#41cf75"
        transform="translate(16 4) scale(2)"
        d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
      />
    </svg>
  );
}
