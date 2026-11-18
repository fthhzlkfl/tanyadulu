// One small inline-SVG set for interface chrome and verdict marks.
// Drawn in currentColor so icons take the brand / verdict colour and look the same on every phone.
// Food, allergen, diet and avatar emoji stay emoji: there they are content, not chrome.

function Svg({ size = 24, children, title, ...rest }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined} focusable="false"
      {...rest}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

export const IconSettings = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Svg>
);

export const IconInfo = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v5.5" />
    <path d="M12 7.5h.01" strokeWidth="3" />
  </Svg>
);

export const IconMic = (p) => (
  <Svg {...p}>
    <rect x="9" y="2.5" width="6" height="12" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <path d="M12 18v3.5" />
  </Svg>
);

export const IconStop = (p) => (
  <Svg {...p}>
    <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
  </Svg>
);

export const IconAsk = (p) => (
  <Svg {...p}>
    <path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-5 4v-4H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z" />
    <path d="M7.5 10h9M7.5 13.5h6" />
  </Svg>
);

export const IconClose = (p) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const IconSearchAI = (p) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
    <path d="M10.5 7.5v6M7.5 10.5h6" />
  </Svg>
);

export const IconHourglass = (p) => (
  <Svg {...p}>
    <path d="M6.5 3h11M6.5 21h11" />
    <path d="M7.5 3c0 5 9 5 9 9s-9 4-9 9M16.5 3c0 5-9 5-9 9s9 4 9 9" />
  </Svg>
);

/* Verdict marks. Shapes differ (tick / exclamation / bar), so they read without colour. */
export const IconTick = (p) => (
  <Svg {...p}><path d="M4.5 12.5l5 5L19.5 7" strokeWidth="3" /></Svg>
);
export const IconExclaim = (p) => (
  <Svg {...p}><path d="M12 4.5v9.5" strokeWidth="3.2" /><path d="M12 19.2h.01" strokeWidth="3.8" /></Svg>
);
export const IconNoEntry = (p) => (
  <Svg {...p}><path d="M5 12h14" strokeWidth="3.6" /></Svg>
);

const VERDICT_ICON = { green: IconTick, amber: IconExclaim, red: IconNoEntry };

/** Verdict mark in a filled disc. variant "badge" = coloured disc, white mark; "plate" = white disc, coloured mark. */
export function VerdictMark({ color, size = 20, variant = 'badge' }) {
  const Icon = VERDICT_ICON[color];
  return (
    <span className={`vmark vmark-${variant} ${color}`} aria-hidden="true" style={{ '--vm': `${size}px` }}>
      <Icon size={Math.round(size * 0.62)} />
    </span>
  );
}
