// Иллюстрация из макета: человек идёт с тростью, рядом щит с тазобедренным суставом
export function Illustration({ className = "w-full max-w-xs mx-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 250" className={className} role="img" aria-label="Человек уверенно идёт с тростью, рядом щит с тазобедренным суставом">
      <circle cx="160" cy="125" r="112" fill="#d4eef0" />
      <circle cx="248" cy="58" r="22" fill="#ffe7a8" />
      <path d="M14 200c50-46 92-28 146-8s100 4 146-34v92H14z" fill="#a8dcd6" />
      <path d="M14 218c60-26 112-8 160 2s90 0 132-20v50H14z" fill="#14a39a" opacity=".8" />
      <g transform="translate(40 40)">
        <path d="M40 0l40 14v34c0 28-18 44-40 52C18 92 0 76 0 48V14z" fill="#0b6e8a" />
        <path d="M40 8l32 11v29c0 22-14 36-32 43C22 84 8 70 8 48V19z" fill="#fff" opacity=".15" />
        <path d="M30 78c0-14 2-22 8-30l8-12" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="30" r="12" fill="#fff" />
        <path d="M24 22c6-10 14-14 22-12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
      </g>
      <g strokeLinecap="round" strokeLinejoin="round">
        <circle cx="190" cy="92" r="15" fill="#f4c7a1" />
        <path d="M176 88c2-12 24-16 30-2-8-4-20-4-30 2z" fill="#9aa9b5" />
        <path d="M178 112h26l8 52h-42z" fill="#14a39a" />
        <path d="M204 118l22 28" stroke="#f4c7a1" strokeWidth="9" fill="none" />
        <path d="M180 118l-8 30" stroke="#f4c7a1" strokeWidth="9" fill="none" />
        <path d="M184 162l-18 40M200 162l22 40" stroke="#0f2a3d" strokeWidth="11" fill="none" />
        <path d="M160 204h14M220 204h16" stroke="#0b6e8a" strokeWidth="9" fill="none" />
        <path d="M226 146v58" stroke="#8a5a3c" strokeWidth="5" fill="none" />
        <path d="M226 146c0-9 12-9 12 0" stroke="#8a5a3c" strokeWidth="5" fill="none" />
      </g>
    </svg>
  );
}
