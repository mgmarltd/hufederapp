import type { SVGProps } from 'react';

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export type IconName =
  | 'dashboard' | 'applications' | 'members' | 'feed' | 'events' | 'dues'
  | 'logout' | 'sun' | 'moon' | 'plus' | 'check' | 'x' | 'pencil' | 'trash'
  | 'search' | 'chevron-right' | 'more' | 'eye' | 'eye-off' | 'mail' | 'lock' | 'scale';

export function Icon({ name, size = 18, ...rest }: Props) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
    ...rest,
  };
  switch (name) {
    case 'dashboard': return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="9" rx="1.5"/>
        <rect x="14" y="3" width="7" height="5" rx="1.5"/>
        <rect x="14" y="12" width="7" height="9" rx="1.5"/>
        <rect x="3" y="16" width="7" height="5" rx="1.5"/>
      </svg>
    );
    case 'applications': return (
      <svg {...common}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <path d="M14 2v6h6"/>
        <path d="M9 14l2 2 4-4"/>
      </svg>
    );
    case 'members': return (
      <svg {...common}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    );
    case 'feed': return (
      <svg {...common}>
        <path d="M4 11a9 9 0 0 1 9 9"/>
        <path d="M4 4a16 16 0 0 1 16 16"/>
        <circle cx="5" cy="19" r="1.5" fill="currentColor"/>
      </svg>
    );
    case 'events': return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    );
    case 'dues': return (
      <svg {...common}>
        <rect x="2" y="6" width="20" height="14" rx="2"/>
        <path d="M16 14h2"/>
        <path d="M2 10h20"/>
      </svg>
    );
    case 'logout': return (
      <svg {...common}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
        <polyline points="16 17 21 12 16 7"/>
        <line x1="21" y1="12" x2="9" y2="12"/>
      </svg>
    );
    case 'sun': return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
      </svg>
    );
    case 'moon': return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
      </svg>
    );
    case 'plus': return (
      <svg {...common}>
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    );
    case 'check': return (
      <svg {...common}><polyline points="20 6 9 17 4 12"/></svg>
    );
    case 'x': return (
      <svg {...common}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    );
    case 'pencil': return (
      <svg {...common}>
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4z"/>
      </svg>
    );
    case 'trash': return (
      <svg {...common}>
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        <path d="M10 11v6M14 11v6"/>
      </svg>
    );
    case 'search': return (
      <svg {...common}><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    );
    case 'chevron-right': return (
      <svg {...common}><polyline points="9 18 15 12 9 6"/></svg>
    );
    case 'more': return (
      <svg {...common}><circle cx="12" cy="5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="19" r="1.5" fill="currentColor"/></svg>
    );
    case 'eye': return (
      <svg {...common}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
    );
    case 'eye-off': return (
      <svg {...common}><path d="M17.94 17.94A10.06 10.06 0 0 1 12 20C5 20 1 12 1 12a17.6 17.6 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10 10 0 0 1 12 4c7 0 11 8 11 8a17.7 17.7 0 0 1-3.16 4.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
    );
    case 'mail': return (
      <svg {...common}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>
    );
    case 'lock': return (
      <svg {...common}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    );
    case 'scale': return (
      <svg {...common}>
        <path d="M12 3v18"/>
        <path d="M5 8h14"/>
        <path d="M7 21h10"/>
        <path d="M5 8l-3 7a4 4 0 0 0 6 0z"/>
        <path d="M19 8l3 7a4 4 0 0 1-6 0z"/>
      </svg>
    );
  }
}
