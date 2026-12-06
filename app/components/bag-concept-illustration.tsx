export function BagConceptIllustration({ color, label }: { color: string; label: string }) {
  return (
    <svg
      viewBox="0 0 480 360"
      className="h-full w-full max-w-xl"
      role="img"
      aria-label={label}
    >
      <ellipse cx="240" cy="332" rx="135" ry="12" fill="#d8d0c7" />
      <path d="M166 129V101c0-45 31-69 74-69s74 24 74 69v28" fill="none" stroke="#59463b" strokeWidth="15" strokeLinecap="round" />
      <path d="M134 114h212l-20 208H154z" fill={color} stroke="#443a34" strokeWidth="5" strokeLinejoin="round" />
      <path d="M135 124h210" fill="none" stroke="#443a34" strokeWidth="6" />
      <path d="M178 171h124" fill="none" stroke="#ffffff" strokeOpacity=".28" strokeWidth="4" />
    </svg>
  );
}
