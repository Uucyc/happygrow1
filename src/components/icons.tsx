/* Hand-drawn inline SVG icon set — no icon libraries, no emoji-as-icon. */

interface P {
  className?: string;
}

export const SproutIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M12 21v-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M12 13c0-4 2.5-6.5 7-6.5 0 4.5-2.5 6.5-7 6.5Z" fill="#8fd14f" stroke="#6fbf44" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M12 11C12 7.5 9.8 5.5 5.5 5.5c0 4 2.2 5.5 6.5 5.5Z" fill="#b7e581" stroke="#6fbf44" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M7 21h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CoinIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="12" cy="12" r="9.5" fill="#f5c34d" stroke="#c98d1f" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="6" fill="none" stroke="#c98d1f" strokeWidth="1.2" strokeDasharray="2.4 2" />
    <path d="M12 15v-5.4M12 9.6c0-1.4 1-2.3 2.6-2.3M12 12.4c0-1.4-1-2.2-2.6-2.2" stroke="#8a5c10" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const DropIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M12 3.5c3.5 4.4 6 7.6 6 10.7a6 6 0 1 1-12 0c0-3.1 2.5-6.3 6-10.7Z" fill="#5fc6e8" stroke="#38a8d0" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9.2 13.8a3 3 0 0 0 1.6 3.3" stroke="#d9f4fc" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const FlaskIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M10 3.5h4M11 3.5v5L6.2 17a2.6 2.6 0 0 0 2.3 3.9h7a2.6 2.6 0 0 0 2.3-3.9L13 8.5v-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8.2 14.5h7.6l1.4 2.6a1.6 1.6 0 0 1-1.4 2.4H8.2a1.6 1.6 0 0 1-1.4-2.4l1.4-2.6Z" fill="#f2a06b" />
    <circle cx="11" cy="17" r="0.9" fill="#fff3e6" />
    <circle cx="13.6" cy="18" r="0.6" fill="#fff3e6" />
  </svg>
);

export const SackIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M9 7 7.5 4.2h9L15 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 7c-2.4 2-4 4.7-4 7.8 0 3.6 2.7 5.7 7 5.7s7-2.1 7-5.7c0-3.1-1.6-5.8-4-7.8H9Z" fill="#c9a15e" stroke="#9a7638" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9.4 11.5c.6 2 1.4 3 2.6 3s2-1 2.6-3" stroke="#6d501e" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const StallIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M4 9.5 5.5 4h13L20 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M4 9.5c0 1.2 1 2.2 2.3 2.2S8.6 10.7 8.6 9.5c0 1.2 1 2.2 2.3 2.2s2.3-1 2.3-2.2c0 1.2 1 2.2 2.3 2.2s2.3-1 2.3-2.2c0 1.2 1 2.2 2.2 2.2 1.3 0 2.3-1 2.3-2.2Z" fill="#ef6a5a" stroke="#b93f31" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M6 12.5V20h12v-7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M9.5 20v-4.5h5V20" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const MoonIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7Z" fill="#e86fb4" stroke="#c74f92" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="16.5" cy="6" r="0.9" fill="#f5a3d2" />
    <circle cx="19.5" cy="9.5" r="0.6" fill="#f5a3d2" />
  </svg>
);

export const LockIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="#4a6f52" stroke="#26422d" strokeWidth="1.4" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="15" r="1.4" fill="#e9f2e4" />
  </svg>
);

export const BoltOffIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M13 3 6 13.5h4.5L10 21l7-10.5h-4.5L13 3Z" fill="#34563d" stroke="#6f9273" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M4 20 20 4" stroke="#ef6a5a" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const CheckIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrendUpIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M5 17.5 11 11l3.5 3.5L19 9.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.5 9.5H19V14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrendDownIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M5 6.5 11 13l3.5-3.5L19 14.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.5 14.5H19V10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ScrollIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M7 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ChipIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <rect x="10" y="10" width="4" height="4" rx="0.8" fill="currentColor" />
    <path d="M9.5 7V4M14.5 7V4M9.5 20v-3M14.5 20v-3M7 9.5H4M7 14.5H4M20 9.5h-3M20 14.5h-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const CalendarIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="8.5" cy="14" r="1.2" fill="currentColor" />
    <circle cx="12" cy="14" r="1.2" fill="currentColor" />
    <circle cx="15.5" cy="14" r="1.2" fill="currentColor" opacity="0.45" />
  </svg>
);

export const FlameIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M12 3.5c.6 3-3.8 4.8-3.8 9a5.8 5.8 0 0 0 11.6 0c0-2.4-1.2-4-2.3-5.3-.3 1.5-.9 2.3-1.9 2.8.4-2.6-.8-5-3.6-6.5Z" fill="#f2a06b" stroke="#e8874a" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M12 20.2a3 3 0 0 1-3-3c0-1.8 1.4-2.6 3-4.2 1.6 1.6 3 2.4 3 4.2a3 3 0 0 1-3 3Z" fill="#f5c34d" />
  </svg>
);

export const VerifyIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m12 2.5 2.4 2 3.1-.3 1 3 2.7 1.5-1 3 1 3-2.7 1.5-1 3-3.1-.3-2.4 2-2.4-2-3.1.3-1-3L2.8 14l1-3-1-3 2.7-1.5 1-3 3.1.3 2.4-2Z" fill="#5fc6e8" />
    <path d="m8.7 12.3 2.2 2.2 4.4-4.6" stroke="#0c1810" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
