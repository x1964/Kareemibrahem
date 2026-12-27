/**
 * Green handset with pulsing grey ring arcs for the contact section's
 * drop-in animation. The handset occupies the centre ~80×62 units of the
 * 164×84 viewBox, so when the SVG is sized to twice the handset width the
 * arcs spill symmetrically outside the layout box (like the reference video).
 */
export function ContactPhone({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 164 84"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g
        className="contact-phone-arcs"
        fill="none"
        stroke="#b8bcc1"
        strokeWidth="4.2"
        strokeLinecap="round"
      >
        <path
          className="contact-phone-arc"
          style={{ animationDelay: "0s" }}
          d="M25 12 C 7 28 7 56 25 72"
        />
        <path
          className="contact-phone-arc"
          style={{ animationDelay: ".16s" }}
          d="M34 23 C 23 33 23 51 34 61"
        />
        <path
          className="contact-phone-arc"
          style={{ animationDelay: ".32s" }}
          d="M139 12 C 157 28 157 56 139 72"
        />
        <path
          className="contact-phone-arc"
          style={{ animationDelay: ".48s" }}
          d="M130 23 C 141 33 141 51 130 61"
        />
      </g>
      <path
        fill="#21b869"
        transform="translate(36.4 6.6) scale(3.8 2.95)"
        d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.278 1.684l-1.547 1.958a1.5 1.5 0 0 1-.28 1.78 11.25 11.25 0 0 0 5.366 5.366 1.5 1.5 0 0 1 1.78-.28l1.958-1.547a1.875 1.875 0 0 1 1.684-.278l4.423 1.105c.834.209 1.42.96 1.42 1.819V19.5a3 3 0 0 1-3 3h-.75C8.716 22.5 1.5 15.284 1.5 6.75V4.5Z"
      />
    </svg>
  );
}
