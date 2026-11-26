const D: Record<string, string> = {
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 13l4 4L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  pencil: 'M4 20h4L19 9l-4-4L4 16v4z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  bell: 'M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  left: 'M15 18l-6-6 6-6',
  right: 'M9 18l6-6-6-6',
  down: 'M6 9l6 6 6-6',
  dots: 'M12 5h.01M12 12h.01M12 19h.01',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  users:
    'M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  checkc: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12l3 3 5-6',
};

export function Icon({
  n,
  className = 'h-4 w-4',
}: {
  n: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={D[n]} />
    </svg>
  );
}

export function Illustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden>
      <circle cx="50" cy="60" r="38" fill="#fbcfe8" opacity=".6" />
      <circle cx="115" cy="95" r="34" fill="#fde68a" opacity=".7" />
      <rect
        x="35"
        y="35"
        width="95"
        height="85"
        rx="14"
        fill="#fff"
        stroke="#c7d2fe"
        strokeWidth="3"
      />
      <rect x="35" y="35" width="95" height="24" rx="14" fill="#6366f1" />
      <path
        d="M60 28v14M105 28v14"
        stroke="#4338ca"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M62 92l14 14 28-32"
        stroke="#2563eb"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
