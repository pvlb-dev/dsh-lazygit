/** Original branch-in-a-terminal glyph used for the Lazygit guide card. */
export function LazygitIcon({ size = 22, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3.5" y="4.5" width="25" height="23" rx="6" opacity="0.38" />
      <path d="M11 10v11" />
      <path d="M11 17c0-3 2.2-4.8 5-4.8h4" />
      <circle cx="11" cy="9" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="11" cy="23" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="22" cy="12.2" r="2.2" fill="currentColor" stroke="none" />
      <path d="m18.5 20.5 2 2 2-2" opacity="0.9" />
    </svg>
  )
}

/** Small info glyph for the standalone card's info segment. */
export function InfoIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="4.8" r="0.85" fill="currentColor" />
      <path d="M8 7.1v3.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
