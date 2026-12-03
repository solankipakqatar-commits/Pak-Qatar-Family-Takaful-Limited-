import React, { useId } from 'react';

export interface Pq3dIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

interface IconSurfaceIds {
  gold: string;
  shine: string;
  shade: string;
}

function use3dIds(): IconSurfaceIds {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return {
    gold: `pq3d-gold-${raw}`,
    shine: `pq3d-shine-${raw}`,
    shade: `pq3d-shade-${raw}`,
  };
}

interface Base3dSvgProps extends Omit<Pq3dIconProps, 'children'> {
  children: (ids: IconSurfaceIds) => React.ReactNode;
}

const Base3dSvg: React.FC<Base3dSvgProps> = ({
  className = 'w-5 h-5',
  size,
  strokeWidth: _strokeWidth,
  style,
  children,
  ...rest
}) => {
  const ids = use3dIds();
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 pq-3d-icon ${className}`}
      style={style}
      {...rest}
    >
      <defs>
        <linearGradient id={ids.gold} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE694" />
          <stop offset="48%" stopColor="#F5B335" />
          <stop offset="100%" stopColor="#BA7808" />
        </linearGradient>
        <linearGradient id={ids.shine} x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.shade} x1="4" y1="4" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D1012" stopOpacity="0" />
          <stop offset="60%" stopColor="#0D1012" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0D1012" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      {children(ids)}
    </svg>
  );
};

/* ============================================================================
 * 1. DIRECTIONAL & ACTION CONTROLS
 * ========================================================================== */

export const ArrowLeft: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M11.6 5.4L4.8 12.2a1.1 1.1 0 000 1.56l6.8 6.8a1.1 1.1 0 001.88-.78v-3.5h6.7a1.5 1.5 0 001.5-1.5v-3.6a1.5 1.5 0 00-1.5-1.5h-6.7V6.18a1.1 1.1 0 00-1.88-.78z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M10.8 4.6L4 11.4a1.1 1.1 0 000 1.56l6.8 6.8a1.1 1.1 0 001.88-.78v-3.5h6.7a1.5 1.5 0 001.5-1.5v-3.6a1.5 1.5 0 00-1.5-1.5h-6.7V5.38a1.1 1.1 0 00-1.88-.78z"
          fill="currentColor"
        />
        <path
          d="M10.8 4.6L4 11.4a1.1 1.1 0 000 1.56l6.8 6.8a1.1 1.1 0 001.88-.78v-3.5h6.7a1.5 1.5 0 001.5-1.5v-3.6a1.5 1.5 0 00-1.5-1.5h-6.7V5.38a1.1 1.1 0 00-1.88-.78z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M11.2 5.4L5.1 11.5h14.6"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const ArrowRight: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M13.2 5.4l6.8 6.8a1.1 1.1 0 010 1.56l-6.8 6.8a1.1 1.1 0 01-1.88-.78v-3.5H4.6a1.5 1.5 0 01-1.5-1.5v-3.6a1.5 1.5 0 011.5-1.5h6.72V6.18a1.1 1.1 0 011.88-.78z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M12.4 4.6l6.8 6.8a1.1 1.1 0 010 1.56l-6.8 6.8a1.1 1.1 0 01-1.88-.78v-3.5H3.8a1.5 1.5 0 01-1.5-1.5v-3.6a1.5 1.5 0 011.5-1.5h6.72V5.38a1.1 1.1 0 011.88-.78z"
          fill="currentColor"
        />
        <path
          d="M12.4 4.6l6.8 6.8a1.1 1.1 0 010 1.56l-6.8 6.8a1.1 1.1 0 01-1.88-.78v-3.5H3.8a1.5 1.5 0 01-1.5-1.5v-3.6a1.5 1.5 0 011.5-1.5h6.72V5.38a1.1 1.1 0 011.88-.78z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M4.2 10.6h8.2l5 1.5"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const Play: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M7.4 4.8l12.2 7.2a1.2 1.2 0 010 2.08L7.4 21.2a1.2 1.2 0 01-1.8-1.04V5.84a1.2 1.2 0 011.8-1.04z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M6.6 4l12.2 7.2a1.2 1.2 0 010 2.08L6.6 20.4a1.2 1.2 0 01-1.8-1.04V5.04A1.2 1.2 0 016.6 4z"
          fill="currentColor"
        />
        <path
          d="M6.6 4l12.2 7.2a1.2 1.2 0 010 2.08L6.6 20.4a1.2 1.2 0 01-1.8-1.04V5.04A1.2 1.2 0 016.6 4z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M7.2 5.4l9.6 5.6"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const Volume2: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M4.6 9.8h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4.6a1.4 1.4 0 01-1.4-1.4v-2.6a1.4 1.4 0 011.4-1.4z"
          fill="#0D1012"
          fillOpacity="0.22"
          transform="translate(0.5 0.7)"
        />
        <path
          d="M4 9.2h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4a1.4 1.4 0 01-1.4-1.4v-2.6A1.4 1.4 0 014 9.2z"
          fill="currentColor"
        />
        <path
          d="M4 9.2h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4a1.4 1.4 0 01-1.4-1.4v-2.6A1.4 1.4 0 014 9.2z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M16.4 8.6a4.8 4.8 0 010 6.8M18.9 6.2a8.2 8.2 0 010 11.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M4.5 10.2h3.1l4.2-3.2"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const VolumeX: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M4.6 9.8h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4.6a1.4 1.4 0 01-1.4-1.4v-2.6a1.4 1.4 0 011.4-1.4z"
          fill="#0D1012"
          fillOpacity="0.22"
          transform="translate(0.5 0.7)"
        />
        <path
          d="M4 9.2h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4a1.4 1.4 0 01-1.4-1.4v-2.6A1.4 1.4 0 014 9.2z"
          fill="currentColor"
        />
        <path
          d="M4 9.2h3.4l4.8-3.8a.9.9 0 011.46.7v11.6a.9.9 0 01-1.46.7l-4.8-3.8H4a1.4 1.4 0 01-1.4-1.4v-2.6A1.4 1.4 0 014 9.2z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M16.5 9.5l4.4 4.4M20.9 9.5l-4.4 4.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M4.5 10.2h3.1l4.2-3.2"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const ArrowLeftRight: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.6 0.8)" opacity="0.22" fill="#0D1012">
          <path d="M16 3l4.6 4.2-4.6 4.2V8.8H5.2a1.4 1.4 0 010-2.8H16V3z" />
          <path d="M8 12.6l-4.6 4.2L8 21v-2.6h10.8a1.4 1.4 0 000-2.8H8v-3z" />
        </g>
        <path d="M16 2.5l4.6 4.2-4.6 4.2V8.3H5.2a1.4 1.4 0 010-2.8H16V2.5z" fill="currentColor" />
        <path
          d="M8 12.1l-4.6 4.2L8 20.5v-2.6h10.8a1.4 1.4 0 000-2.8H8v-3z"
          fill="currentColor"
          fillOpacity="0.82"
        />
        <path d="M16 2.5l4.6 4.2-4.6 4.2V8.3H5.2a1.4 1.4 0 010-2.8H16V2.5z" fill={`url(#${ids.shine})`} />
        <circle cx="19" cy="6.7" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const ArrowUpRight: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M8.5 6.4h9.8a1.4 1.4 0 011.4 1.4v9.8a1.2 1.2 0 01-2.05.85l-2.7-2.7-6.4 6.4a1.4 1.4 0 01-1.98 0l-1.5-1.5a1.4 1.4 0 010-1.98l6.4-6.4-2.7-2.7A1.2 1.2 0 018.5 6.4z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M7.8 5.5h9.8A1.4 1.4 0 0119 6.9v9.8a1.2 1.2 0 01-2.05.85l-2.7-2.7-6.4 6.4a1.4 1.4 0 01-1.98 0l-1.5-1.5a1.4 1.4 0 010-1.98l6.4-6.4-2.7-2.7A1.2 1.2 0 017.8 5.5z"
          fill="currentColor"
        />
        <path
          d="M7.8 5.5h9.8A1.4 1.4 0 0119 6.9v9.8a1.2 1.2 0 01-2.05.85l-2.7-2.7-6.4 6.4a1.4 1.4 0 01-1.98 0l-1.5-1.5a1.4 1.4 0 010-1.98l6.4-6.4-2.7-2.7A1.2 1.2 0 017.8 5.5z"
          fill={`url(#${ids.shade})`}
        />
        <path d="M9.4 6.6h8.2v8.2" stroke={`url(#${ids.shine})`} strokeWidth="1.2" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const ChevronLeft: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M15.8 5.4a1.5 1.5 0 010 2.12L10.7 12.6l5.1 5.08a1.5 1.5 0 11-2.12 2.12l-6.15-6.14a1.5 1.5 0 010-2.12l6.15-6.14a1.5 1.5 0 012.12 0z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M15.1 4.7a1.5 1.5 0 010 2.12L10 11.9l5.1 5.08a1.5 1.5 0 11-2.12 2.12L6.83 12.96a1.5 1.5 0 010-2.12l6.15-6.14a1.5 1.5 0 012.12 0z"
          fill="currentColor"
        />
        <path
          d="M14.3 5.7L8.4 11.6"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const ChevronRight: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M9.7 5.4a1.5 1.5 0 000 2.12l5.1 5.08-5.1 5.08a1.5 1.5 0 102.12 2.12l6.15-6.14a1.5 1.5 0 000-2.12L11.82 5.4a1.5 1.5 0 00-2.12 0z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M9 4.7a1.5 1.5 0 000 2.12l5.1 5.08L9 16.98a1.5 1.5 0 102.12 2.12l6.15-6.14a1.5 1.5 0 000-2.12L11.12 4.7a1.5 1.5 0 00-2.12 0z"
          fill="currentColor"
        />
        <path
          d="M10.4 5.7l5.4 5.4"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const ChevronDown: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M5.4 9.7a1.5 1.5 0 012.12 0l5.08 5.1 5.08-5.1a1.5 1.5 0 112.12 2.12l-6.14 6.15a1.5 1.5 0 01-2.12 0L5.4 11.82a1.5 1.5 0 010-2.12z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M4.7 9a1.5 1.5 0 012.12 0l5.08 5.1L16.98 9a1.5 1.5 0 112.12 2.12l-6.14 6.15a1.5 1.5 0 01-2.12 0L4.7 11.12A1.5 1.5 0 014.7 9z"
          fill="currentColor"
        />
        <path
          d="M6 10l5.8 5.8"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const RotateCcw: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M4.6 5.6v5.2h5.2l-1.7-1.7a6.6 6.6 0 11-1.1 7.8 1.5 1.5 0 10-2.6 1.5A9.6 9.6 0 106.2 7.2L4.6 5.6z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M4 4.8v5.2h5.2L7.5 8.3a6.6 6.6 0 11-1.1 7.8 1.5 1.5 0 10-2.6 1.5A9.6 9.6 0 105.6 6.4L4 4.8z"
          fill="currentColor"
        />
        <path
          d="M12 3.8a8.2 8.2 0 017.5 4.8"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const RefreshCw: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.6 0.8)" opacity="0.22" fill="#0D1012">
          <path d="M19.8 4.2v4.8H15l1.6-1.6a6.2 6.2 0 00-9.9 2.3 1.4 1.4 0 01-2.6-.9A9 9 0 0118.6 5.4l1.2-1.2z" />
          <path d="M4.2 19.8V15H9l-1.6 1.6a6.2 6.2 0 009.9-2.3 1.4 1.4 0 012.6.9 9 9 0 01-14.5 3.4l-1.2 1.2z" />
        </g>
        <path
          d="M19.2 3.5v4.8h-4.8L16 6.7a6.2 6.2 0 00-9.9 2.3 1.4 1.4 0 01-2.6-.9A9 9 0 0118 4.7l1.2-1.2z"
          fill="currentColor"
        />
        <path
          d="M3.8 19.3v-4.8h4.8L7 16.1a6.2 6.2 0 009.9-2.3 1.4 1.4 0 012.6.9A9 9 0 015 18.1l-1.2 1.2z"
          fill="currentColor"
          fillOpacity="0.82"
        />
        <circle cx="11.5" cy="11.5" r="2.1" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Download: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3.8" y="15.8" width="17.2" height="5" rx="2.2" fill="#0D1012" fillOpacity="0.22" />
        <rect x="3" y="15" width="17.2" height="5" rx="2.2" fill="currentColor" fillOpacity="0.88" />
        <rect x="3" y="15" width="17.2" height="5" rx="2.2" fill={`url(#${ids.shade})`} />
        <path
          d="M10.2 3.5h3.2a1 1 0 011 1v5.8h2.6a.9.9 0 01.64 1.54l-5.14 5.14a1 1 0 01-1.4 0L5.96 11.84A.9.9 0 016.6 10.3h2.6V4.5a1 1 0 011-1z"
          fill="currentColor"
        />
        <path
          d="M10.2 3.5h3.2a1 1 0 011 1v5.8h2.6a.9.9 0 01.64 1.54l-5.14 5.14a1 1 0 01-1.4 0L5.96 11.84A.9.9 0 016.6 10.3h2.6V4.5a1 1 0 011-1z"
          fill={`url(#${ids.shine})`}
        />
        <circle cx="17.3" cy="17.5" r="1.15" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Upload: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3.8" y="15.8" width="17.2" height="5" rx="2.2" fill="#0D1012" fillOpacity="0.22" />
        <rect x="3" y="15" width="17.2" height="5" rx="2.2" fill="currentColor" fillOpacity="0.88" />
        <rect x="3" y="15" width="17.2" height="5" rx="2.2" fill={`url(#${ids.shade})`} />
        <path
          d="M11.1 3.2a1 1 0 011.4 0l5.14 5.14a.9.9 0 01-.64 1.54h-2.6v4.6a1 1 0 01-1 1h-3.2a1 1 0 01-1-1v-4.6H6.6a.9.9 0 01-.64-1.54L11.1 3.2z"
          fill="currentColor"
        />
        <path
          d="M11.1 3.2a1 1 0 011.4 0l5.14 5.14a.9.9 0 01-.64 1.54h-2.6v4.6a1 1 0 01-1 1h-3.2a1 1 0 01-1-1v-4.6H6.6a.9.9 0 01-.64-1.54L11.1 3.2z"
          fill={`url(#${ids.shine})`}
        />
        <circle cx="17.3" cy="17.5" r="1.15" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Send: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M21.4 4.1a1.1 1.1 0 00-1.45-1.35L3.6 9.5a1.1 1.1 0 00-.06 2.02l6.1 2.75 2.75 6.1a1.1 1.1 0 002.02-.06L21.4 4.1z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M20.6 3.3a1.1 1.1 0 00-1.45-1.35L2.8 8.7a1.1 1.1 0 00-.06 2.02l6.1 2.75 2.75 6.1a1.1 1.1 0 002.02-.06L20.6 3.3z"
          fill="currentColor"
        />
        <path
          d="M8.84 13.47L20.4 2.1l-6.7 17.3-4.86-5.93z"
          fill={`url(#${ids.shade})`}
        />
        <path d="M8.84 13.47L19.9 2.6" stroke={`url(#${ids.gold})`} strokeWidth="1.6" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Search: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="11.1" cy="11.2" r="7.2" fill="#0D1012" fillOpacity="0.2" />
        <path
          d="M15.8 15.8l5 5"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="10.4" cy="10.4" r="7" fill="currentColor" />
        <circle cx="10.4" cy="10.4" r="4.3" fill="#FFFFFF" fillOpacity="0.86" />
        <circle cx="10.4" cy="10.4" r="4.3" fill={`url(#${ids.shine})`} />
        <path d="M8 8.4a3.2 3.2 0 014.4-.6" stroke={`url(#${ids.gold})`} strokeWidth="1.35" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const X: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.6 0.8)" opacity="0.22">
          <path d="M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8" stroke="#0D1012" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        <path
          d="M6.2 5.6l11.6 11.6M17.8 5.6L6.2 17.2"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M6.2 5.6l4.6 4.6M17.8 5.6l-4.6 4.6"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 2. NAVIGATION, LAYOUT & STATUS
 * ========================================================================== */

export const Home: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 3.5l8.8 7.2a1.3 1.3 0 01.47 1.01V19.6a2 2 0 01-2 2H5.3a2 2 0 01-2-2v-7.9c0-.39.17-.76.47-1.01l8.83-7.2z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        {/* Roof + Main House Facade */}
        <path
          d="M11.8 2.8l8.8 7.2a1.3 1.3 0 01.47 1.01V18.9a2 2 0 01-2 2H4.5a2 2 0 01-2-2V11c0-.39.17-.76.47-1.01L11.8 2.8z"
          fill="currentColor"
        />
        {/* Shaded Right Roof/Wall Plane */}
        <path
          d="M11.8 2.8l8.8 7.2a1.3 1.3 0 01.47 1.01V18.9a2 2 0 01-2 2H11.8V2.8z"
          fill={`url(#${ids.shade})`}
        />
        {/* Highlight Left Slope */}
        <path d="M3.2 10.6l8.6-7 8.6 7" stroke={`url(#${ids.shine})`} strokeWidth="1.3" strokeLinecap="round" />
        {/* Recessed Gold-Crowned Arch Door */}
        <path d="M9.4 20.9v-5.6a2.4 2.4 0 014.8 0v5.6H9.4z" fill={`url(#${ids.gold})`} />
        <path d="M9.9 15.3a1.9 1.9 0 013.8 0v.6H9.9v-.6z" fill="#FFFFFF" fillOpacity="0.35" />
      </>
    )}
  </Base3dSvg>
);

export const Menu: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.7 0.9)" fill="#0D1012" fillOpacity="0.2">
          <rect x="3" y="5" width="18" height="3" rx="1.5" />
          <rect x="3" y="10.5" width="18" height="3" rx="1.5" />
          <rect x="3" y="16" width="18" height="3" rx="1.5" />
        </g>
        <rect x="3" y="4.5" width="18" height="3.2" rx="1.6" fill="currentColor" />
        <rect x="3" y="10.3" width="18" height="3.2" rx="1.6" fill="currentColor" fillOpacity="0.88" />
        <rect x="3" y="16.1" width="18" height="3.2" rx="1.6" fill="currentColor" fillOpacity="0.78" />
        <rect x="3.6" y="4.9" width="14" height="1" rx="0.5" fill={`url(#${ids.shine})`} />
        <circle cx="19" cy="11.9" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const LayoutGrid: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.7 0.9)" fill="#0D1012" fillOpacity="0.22">
          <rect x="3" y="3" width="8" height="8" rx="2.4" />
          <rect x="13" y="3" width="8" height="8" rx="2.4" />
          <rect x="3" y="13" width="8" height="8" rx="2.4" />
          <rect x="13" y="13" width="8" height="8" rx="2.4" />
        </g>
        <rect x="2.6" y="2.6" width="8.2" height="8.2" rx="2.5" fill="currentColor" />
        <rect x="13" y="2.6" width="8.2" height="8.2" rx="2.5" fill={`url(#${ids.gold})`} />
        <rect x="2.6" y="13" width="8.2" height="8.2" rx="2.5" fill="currentColor" fillOpacity="0.82" />
        <rect x="13" y="13" width="8.2" height="8.2" rx="2.5" fill="currentColor" fillOpacity="0.9" />
        <rect x="2.6" y="2.6" width="8.2" height="8.2" rx="2.5" fill={`url(#${ids.shine})`} />
        <rect x="13" y="13" width="8.2" height="8.2" rx="2.5" fill={`url(#${ids.shade})`} />
      </>
    )}
  </Base3dSvg>
);

export const LogIn: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.5 3.6h6.4a2.4 2.4 0 012.4 2.4v12.8a2.4 2.4 0 01-2.4 2.4h-6.4a1.4 1.4 0 010-2.8h5.8V6.4h-5.8a1.4 1.4 0 010-2.8z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M12 3h6.4a2.4 2.4 0 012.4 2.4v13.2a2.4 2.4 0 01-2.4 2.4H12a1.4 1.4 0 010-2.8h5.8V5.8H12A1.4 1.4 0 0112 3z"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <path
          d="M10.4 7.3l4.7 4.2a.8.8 0 010 1.18l-4.7 4.2a.8.8 0 01-1.33-.6v-2.4H3.2a1.4 1.4 0 010-2.8h5.87V7.9a.8.8 0 011.33-.6z"
          fill="currentColor"
        />
        <path
          d="M10.4 7.3l4.7 4.2a.8.8 0 010 1.18l-4.7 4.2a.8.8 0 01-1.33-.6v-2.4H3.2a1.4 1.4 0 010-2.8h5.87V7.9a.8.8 0 011.33-.6z"
          fill={`url(#${ids.shine})`}
        />
        <circle cx="19" cy="12" r="1.2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const LogOut: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M11.5 3.6H5.6a2.4 2.4 0 00-2.4 2.4v12.8a2.4 2.4 0 002.4 2.4h5.9a1.4 1.4 0 000-2.8H6.1V6.4h5.4a1.4 1.4 0 000-2.8z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M11 3H5.2A2.4 2.4 0 002.8 5.4v13.2A2.4 2.4 0 005.2 21H11a1.4 1.4 0 000-2.8H5.7V5.8H11A1.4 1.4 0 0011 3z"
          fill="currentColor"
          fillOpacity="0.84"
        />
        <path
          d="M15.8 7.3l5.1 4.2a.85.85 0 010 1.28l-5.1 4.2a.8.8 0 01-1.3-.62v-2.4H9.2a1.4 1.4 0 010-2.8h5.3V7.92a.8.8 0 011.3-.62z"
          fill="currentColor"
        />
        <path
          d="M15.8 7.3l5.1 4.2a.85.85 0 010 1.28l-5.1 4.2a.8.8 0 01-1.3-.62v-2.4H9.2a1.4 1.4 0 010-2.8h5.3V7.92a.8.8 0 011.3-.62z"
          fill={`url(#${ids.shine})`}
        />
        <circle cx="17.8" cy="12" r="1.2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Bell: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12" cy="19.8" r="2.2" fill={`url(#${ids.gold})`} />
        <path
          d="M12.6 3.5a6.6 6.6 0 00-6.6 6.6v4.1l-1.8 2.4a1.2 1.2 0 00.96 1.92h14.8a1.2 1.2 0 00.96-1.92l-1.8-2.4v-4.1a6.6 6.6 0 00-6.52-6.6z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M12 2.8a6.6 6.6 0 00-6.6 6.6v4.2l-1.8 2.4a1.2 1.2 0 00.96 1.92h14.88a1.2 1.2 0 00.96-1.92l-1.8-2.4V9.4A6.6 6.6 0 0012 2.8z"
          fill="currentColor"
        />
        <path
          d="M12 2.8a6.6 6.6 0 016.6 6.6v4.2l1.8 2.4a1.2 1.2 0 01-.96 1.92H12V2.8z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M8.1 7.2c.6-1.5 1.8-2.4 3.2-2.6"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="17.6" cy="5.4" r="2.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Sparkles: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M10.4 3.2c1.1 4.8 3.6 7.3 8.4 8.4-4.8 1.1-7.3 3.6-8.4 8.4-1.1-4.8-3.6-7.3-8.4-8.4 4.8-1.1 7.3-3.6 8.4-8.4z"
          fill="#0D1012"
          fillOpacity="0.18"
          transform="translate(0.6 0.8)"
        />
        <path
          d="M10.2 2.6c1.1 4.9 3.7 7.5 8.6 8.6-4.9 1.1-7.5 3.7-8.6 8.6-1.1-4.9-3.7-7.5-8.6-8.6 4.9-1.1 7.5-3.7 8.6-8.6z"
          fill="currentColor"
        />
        <path
          d="M10.2 2.6c1.1 4.9 3.7 7.5 8.6 8.6-4.9 1.1-7.5 3.7-8.6 8.6V2.6z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M18.6 2.8c.45 1.95 1.55 3.05 3.5 3.5-1.95.45-3.05 1.55-3.5 3.5-.45-1.95-1.55-3.05-3.5-3.5 1.95-.45 3.05-1.55 3.5-3.5z"
          fill={`url(#${ids.gold})`}
        />
        <circle cx="19" cy="18.2" r="2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Check: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M5.4 13.4l4.4 4.4 9.6-10"
          stroke="#0D1012"
          strokeOpacity="0.22"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.8 12.6l4.4 4.4 9.6-10"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 12.3l4.2 4.2 4-4.2"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const CheckCircle2: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12.6" cy="12.9" r="9.4" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <circle cx="12" cy="12" r="9.5" fill={`url(#${ids.shade})`} />
        <path
          d="M5.5 8a8 8 0 019.6-2.8"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M8.3 12.2l2.6 2.6 5.2-5.4"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="17.8" cy="6.4" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Info: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12.6" cy="12.9" r="9.4" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <circle cx="12" cy="12" r="9.5" fill={`url(#${ids.shade})`} />
        <path d="M6 7.5a7.5 7.5 0 019.2-2.2" stroke={`url(#${ids.shine})`} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="12" cy="8" r="1.35" fill={`url(#${ids.gold})`} />
        <rect x="10.8" y="11" width="2.4" height="6.2" rx="1.2" fill="#FFFFFF" />
      </>
    )}
  </Base3dSvg>
);

export const HelpCircle: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12.6" cy="12.9" r="9.4" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <circle cx="12" cy="12" r="9.5" fill={`url(#${ids.shade})`} />
        <path d="M5.8 7.6a7.8 7.8 0 019.6-2.4" stroke={`url(#${ids.shine})`} strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M9.4 9.2a2.7 2.7 0 015.2.8c0 1.7-2.6 2.1-2.6 3.7"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="16.8" r="1.35" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const AlertCircle: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12.6" cy="12.9" r="9.4" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <circle cx="12" cy="12" r="9.5" fill={`url(#${ids.shade})`} />
        <path d="M5.8 7.6a7.8 7.8 0 019.6-2.4" stroke={`url(#${ids.shine})`} strokeWidth="1.4" strokeLinecap="round" />
        <rect x="10.8" y="6.8" width="2.4" height="6.2" rx="1.2" fill="#FFFFFF" />
        <circle cx="12" cy="16.2" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 3. PROTECTION, SHARIAH & GOVERNANCE
 * ========================================================================== */

export const Shield: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 3l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6-4.8-2.1-8.2-5.7-8.2-10.6v-6L12.6 3z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M12 2.2l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6-4.8-2.1-8.2-5.7-8.2-10.6v-6L12 2.2z"
          fill="currentColor"
        />
        <path
          d="M12 2.2l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6V2.2z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M12 4.6l5.6 2.1v4.4c0 3.3-2.2 5.9-5.6 7.5-3.4-1.6-5.6-4.2-5.6-7.5V6.7L12 4.6z"
          fill="#FFFFFF"
          fillOpacity="0.18"
        />
        <path d="M5 6.1L12 3.5" stroke={`url(#${ids.shine})`} strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="12" cy="10.5" r="2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const ShieldCheck: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 3l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6-4.8-2.1-8.2-5.7-8.2-10.6v-6L12.6 3z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M12 2.2l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6-4.8-2.1-8.2-5.7-8.2-10.6v-6L12 2.2z"
          fill="currentColor"
        />
        <path d="M12 2.2l8.2 3.1v6c0 4.9-3.4 8.5-8.2 10.6V2.2z" fill={`url(#${ids.shade})`} />
        <path d="M5 6.1L12 3.5" stroke={`url(#${ids.shine})`} strokeWidth="1.3" strokeLinecap="round" />
        <path
          d="M8.7 11.7l2.3 2.3 4.6-4.8"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="5.4" r="1.25" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const BadgeCheck: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 2.8l2.5 1.7 3-.3 1.2 2.8 2.6 1.5-.6 3 1.6 2.5-1.6 2.5.6 3-2.6 1.5-1.2 2.8-3-.3-2.5 1.7-2.5-1.7-3 .3-1.2-2.8-2.6-1.5.6-3-1.6-2.5 1.6-2.5-.6-3 2.6-1.5 1.2-2.8 3 .3 2.5-1.7z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M12 2l2.5 1.7 3-.3 1.2 2.8 2.6 1.5-.6 3 1.6 2.5-1.6 2.5.6 3-2.6 1.5-1.2 2.8-3-.3L12 22l-2.5-1.7-3 .3-1.2-2.8-2.6-1.5.6-3-1.6-2.5 1.6-2.5-.6-3 2.6-1.5 1.2-2.8 3 .3L12 2z"
          fill="currentColor"
        />
        <circle cx="12" cy="12" r="5.6" fill={`url(#${ids.gold})`} />
        <path
          d="M9.4 12.1l1.8 1.8 3.6-3.8"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )}
  </Base3dSvg>
);

export const Scale: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="6.6" y="19.6" width="11.6" height="2.4" rx="1.2" fill="#0D1012" fillOpacity="0.2" />
        <rect x="10.8" y="4.5" width="2.4" height="15" rx="1.2" fill="currentColor" />
        <rect x="6" y="19" width="12" height="2.6" rx="1.3" fill="currentColor" />
        <rect x="3.5" y="5.6" width="17" height="2.2" rx="1.1" fill="currentColor" />
        <circle cx="12" cy="4.2" r="1.8" fill={`url(#${ids.gold})`} />
        {/* Left & Right Volumetric Pans */}
        <path d="M5.6 7.8L3 13.6h5.2L5.6 7.8z" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
        <path d="M2.6 13.6a3 3 0 006 0H2.6z" fill="currentColor" />
        <path d="M18.4 7.8l-2.6 5.8H21l-2.6-5.8z" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
        <path d="M15.4 13.6a3 3 0 006 0h-6z" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const BookOpen: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M3.2 6a2 2 0 012-2H10a2.8 2.8 0 012.6 1.7A2.8 2.8 0 0115.2 4H20a2 2 0 012 2v12.8a1.5 1.5 0 01-1.5 1.5H15a2.8 2.8 0 00-2.4 1.3 2.8 2.8 0 00-2.4-1.3H4.7a1.5 1.5 0 01-1.5-1.5V6z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M2.5 5.2a2 2 0 012-2h4.8a2.8 2.8 0 012.7 1.8v14.8a2.8 2.8 0 00-2.7-1.4H4.5a2 2 0 01-2-2V5.2z"
          fill="currentColor"
        />
        <path
          d="M21.5 5.2a2 2 0 00-2-2h-4.8A2.8 2.8 0 0012 5v14.8a2.8 2.8 0 012.7-1.4h4.8a2 2 0 002-2V5.2z"
          fill="currentColor"
          fillOpacity="0.82"
        />
        <path d="M2.5 5.2a2 2 0 012-2h4.8a2.8 2.8 0 012.7 1.8v14.8" fill={`url(#${ids.shine})`} />
        <path d="M5.2 7.5h4.2M5.2 10.6h4.2M14.6 7.5h4.2" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="11.1" y="5" width="1.8" height="14.5" rx="0.9" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Landmark: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3.5" y="18.6" width="17.8" height="3" rx="1.2" fill="#0D1012" fillOpacity="0.2" />
        <path d="M12 2.4l9.2 5.4a.8.8 0 01-.4 1.5H3.2a.8.8 0 01-.4-1.5L12 2.4z" fill="currentColor" />
        <path d="M12 2.4l9.2 5.4a.8.8 0 01-.4 1.5H12V2.4z" fill={`url(#${ids.shade})`} />
        <rect x="5" y="10.2" width="2.4" height="7.5" rx="0.8" fill="currentColor" fillOpacity="0.86" />
        <rect x="10.8" y="10.2" width="2.4" height="7.5" rx="0.8" fill="currentColor" />
        <rect x="16.6" y="10.2" width="2.4" height="7.5" rx="0.8" fill="currentColor" fillOpacity="0.76" />
        <rect x="3" y="18" width="18" height="3.2" rx="1.2" fill="currentColor" />
        <circle cx="12" cy="6.2" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Globe: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="12.6" cy="12.8" r="9.4" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <circle cx="12" cy="12" r="9.5" fill={`url(#${ids.shade})`} />
        <ellipse cx="12" cy="12" rx="4.4" ry="9.3" stroke="#FFFFFF" strokeOpacity="0.78" strokeWidth="1.4" />
        <path d="M3 9.2h18M3 14.8h18" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="1.35" />
        <path d="M6 6.8a7.4 7.4 0 018.8-1.8" stroke={`url(#${ids.shine})`} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="16.5" cy="9.2" r="1.3" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 4. FINANCE, PAYMENTS & CALCULATOR
 * ========================================================================== */

export const Calculator: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="4.6" y="3" width="15.8" height="19" rx="3.2" fill="#0D1012" fillOpacity="0.22" />
        <rect x="4" y="2.2" width="16" height="19.2" rx="3.2" fill="currentColor" />
        <rect x="4" y="2.2" width="16" height="19.2" rx="3.2" fill={`url(#${ids.shade})`} />
        <rect x="6.4" y="4.6" width="11.2" height="4.2" rx="1.2" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="6.4" y="10.8" width="2.8" height="2.6" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="10.6" y="10.8" width="2.8" height="2.6" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="14.8" y="10.8" width="2.8" height="2.6" rx="0.9" fill={`url(#${ids.gold})`} />
        <rect x="6.4" y="14.8" width="2.8" height="2.6" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="10.6" y="14.8" width="2.8" height="2.6" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="14.8" y="14.8" width="2.8" height="4.2" rx="0.9" fill={`url(#${ids.gold})`} />
        <path d="M5.6 3.5h12.8" stroke={`url(#${ids.shine})`} strokeWidth="1.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const CreditCard: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="2.8" y="5.6" width="19.4" height="14" rx="3" fill="#0D1012" fillOpacity="0.22" />
        <rect x="2" y="4.8" width="19.6" height="14" rx="3" fill="currentColor" />
        <rect x="2" y="4.8" width="19.6" height="14" rx="3" fill={`url(#${ids.shade})`} />
        <rect x="2" y="8" width="19.6" height="2.6" fill="#FFFFFF" fillOpacity="0.24" />
        {/* 3D Gold EMV Chip */}
        <rect x="4.5" y="12.2" width="4.4" height="3.4" rx="0.9" fill={`url(#${ids.gold})`} />
        <rect x="11.5" y="13.4" width="7" height="1.6" rx="0.8" fill="#FFFFFF" fillOpacity="0.72" />
        <path d="M4 6h14" stroke={`url(#${ids.shine})`} strokeWidth="1.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Coins: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        {/* Bottom-right Coin Stack */}
        <circle cx="15.4" cy="15.6" r="6" fill="#0D1012" fillOpacity="0.22" />
        <circle cx="14.8" cy="14.8" r="6" fill="currentColor" fillOpacity="0.82" />
        <circle cx="14.8" cy="14.8" r="6" fill={`url(#${ids.shade})`} />
        {/* Top-left Hero Coin */}
        <circle cx="9.8" cy="10.2" r="6.4" fill="#0D1012" fillOpacity="0.2" />
        <circle cx="9.2" cy="9.4" r="6.4" fill={`url(#${ids.gold})`} />
        <circle cx="9.2" cy="9.4" r="4.1" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.2" />
        <path d="M6.2 5.4a5.2 5.2 0 015.4-1" stroke={`url(#${ids.shine})`} strokeWidth="1.3" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Wallet: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3.2" y="6.2" width="18.6" height="14.2" rx="3" fill="#0D1012" fillOpacity="0.22" />
        {/* Top Flap */}
        <path d="M4 6.5a2.6 2.6 0 012.6-2.6H17.2a1.6 1.6 0 011.6 1.6v2H4v-1z" fill="currentColor" fillOpacity="0.72" />
        {/* Main Body */}
        <rect x="2.5" y="6.8" width="18.6" height="13.4" rx="2.8" fill="currentColor" />
        <rect x="2.5" y="6.8" width="18.6" height="13.4" rx="2.8" fill={`url(#${ids.shade})`} />
        {/* Side Clasp */}
        <rect x="14.6" y="10.8" width="7.2" height="5.4" rx="2" fill={`url(#${ids.gold})`} />
        <circle cx="17.2" cy="13.5" r="1.15" fill="#FFFFFF" />
        <path d="M4.2 8h13" stroke={`url(#${ids.shine})`} strokeWidth="1.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Receipt: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M5.6 3.2h13.6a1.5 1.5 0 011.5 1.5v16.5l-2.4-1.6-2.3 1.6-2.4-1.6-2.4 1.6-2.3-1.6-2.4 1.6V4.7a1.5 1.5 0 011.5-1.5z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M5 2.5h13.6a1.5 1.5 0 011.5 1.5v16.5l-2.4-1.6-2.3 1.6-2.4-1.6-2.4 1.6-2.3-1.6L6 20.5V4a1.5 1.5 0 011.5-1.5H5z"
          fill="currentColor"
        />
        <path
          d="M5 2.5h13.6a1.5 1.5 0 011.5 1.5v16.5l-2.4-1.6-2.3 1.6-2.4-1.6V2.5H5z"
          fill={`url(#${ids.shade})`}
        />
        <rect x="7.8" y="6.8" width="8" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.86" />
        <rect x="7.8" y="10.6" width="5.2" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.72" />
        <circle cx="15.4" cy="13.8" r="1.8" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const TrendingUp: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.6 0.8)" fill="#0D1012" fillOpacity="0.2">
          <rect x="3" y="14" width="3.8" height="6" rx="1.2" />
          <rect x="9.6" y="10.5" width="3.8" height="9.5" rx="1.2" />
          <rect x="16.2" y="7" width="3.8" height="13" rx="1.2" />
        </g>
        <rect x="2.6" y="13.5" width="3.8" height="6.2" rx="1.2" fill="currentColor" fillOpacity="0.68" />
        <rect x="9.4" y="10" width="3.8" height="9.7" rx="1.2" fill="currentColor" fillOpacity="0.84" />
        <rect x="16.2" y="6.6" width="3.8" height="13.1" rx="1.2" fill="currentColor" />
        <path
          d="M3.5 10.8L10 6.2l3.8 2.4L19.6 4"
          stroke={`url(#${ids.gold})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.6" cy="4" r="1.9" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Briefcase: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3" y="7.6" width="18.6" height="13.2" rx="2.8" fill="#0D1012" fillOpacity="0.22" />
        <path d="M8.6 7V4.8a1.8 1.8 0 011.8-1.8h3.2a1.8 1.8 0 011.8 1.8V7" stroke="currentColor" strokeWidth="2.2" />
        <rect x="2.4" y="6.8" width="19.2" height="13.4" rx="2.8" fill="currentColor" />
        <rect x="2.4" y="6.8" width="19.2" height="13.4" rx="2.8" fill={`url(#${ids.shade})`} />
        <path d="M2.6 11.4h18.8" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.4" />
        <rect x="10.2" y="10.4" width="3.6" height="2.8" rx="0.9" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 5. DOCUMENTS & CLAIMS
 * ========================================================================== */

export const ClipboardList: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="4.8" y="4.2" width="15.2" height="17.6" rx="2.6" fill="#0D1012" fillOpacity="0.22" />
        <rect x="4.2" y="3.5" width="15.6" height="17.8" rx="2.6" fill="currentColor" />
        <rect x="4.2" y="3.5" width="15.6" height="17.8" rx="2.6" fill={`url(#${ids.shade})`} />
        <rect x="8.2" y="2" width="7.6" height="3.6" rx="1.4" fill={`url(#${ids.gold})`} />
        <circle cx="8" cy="10" r="1.15" fill="#FFFFFF" />
        <rect x="10.6" y="9.1" width="6" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.86" />
        <circle cx="8" cy="14" r="1.15" fill="#FFFFFF" />
        <rect x="10.6" y="13.1" width="6" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.72" />
        <circle cx="8" cy="17.8" r="1.15" fill={`url(#${ids.gold})`} />
        <rect x="10.6" y="16.9" width="4.4" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.72" />
      </>
    )}
  </Base3dSvg>
);

export const FileText: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M5.6 3h8.8l4.8 4.8v12.8a2 2 0 01-2 2H5.6a2 2 0 01-2-2V5a2 2 0 012-2z" fill="#0D1012" fillOpacity="0.2" />
        <path d="M5 2.4h8.6l4.8 4.8V20a2 2 0 01-2 2H5a2 2 0 01-2-2V4.4a2 2 0 012-2z" fill="currentColor" />
        <path d="M13.6 2.4v4.8h4.8l-4.8-4.8z" fill={`url(#${ids.gold})`} />
        <rect x="6.5" y="10.2" width="8.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="6.5" y="13.8" width="8.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.74" />
        <rect x="6.5" y="17.2" width="5.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.62" />
        <path d="M5.5 3.6h7.2" stroke={`url(#${ids.shine})`} strokeWidth="1.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const FilePenLine: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M5 2.6h8.2l4.4 4.4V19a2 2 0 01-2 2H5a2 2 0 01-2-2V4.6a2 2 0 012-2z" fill="currentColor" fillOpacity="0.88" />
        <path d="M13.2 2.6V7h4.4l-4.4-4.4z" fill="#FFFFFF" fillOpacity="0.4" />
        <rect x="6" y="9.8" width="6.2" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.82" />
        <rect x="6" y="13.6" width="4.4" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.7" />
        {/* 3D Stylized Pen */}
        <path d="M19.8 10.6a1.6 1.6 0 012.2 2.2l-6.4 6.4-3.2.9.9-3.2 6.5-6.3z" fill={`url(#${ids.gold})`} />
        <path d="M18.4 12l2.1 2.1" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" />
      </>
    )}
  </Base3dSvg>
);

export const FileCheck2: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M5 2.4h8.4l4.4 4.4v12.8a2 2 0 01-2 2H5a2 2 0 01-2-2V4.4a2 2 0 012-2z" fill="currentColor" />
        <path d="M13.4 2.4v4.4h4.4l-4.4-4.4z" fill="#FFFFFF" fillOpacity="0.38" />
        <rect x="6.2" y="9.4" width="6.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <rect x="6.2" y="13" width="4.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.68" />
        <circle cx="17.2" cy="17.2" r="4.8" fill={`url(#${ids.gold})`} />
        <path d="M15.1 17.2l1.4 1.4 2.8-2.9" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </Base3dSvg>
);

export const FilePlus2: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M5 2.4h8.4l4.4 4.4v12.8a2 2 0 01-2 2H5a2 2 0 01-2-2V4.4a2 2 0 012-2z" fill="currentColor" />
        <path d="M13.4 2.4v4.4h4.4l-4.4-4.4z" fill="#FFFFFF" fillOpacity="0.38" />
        <rect x="6.2" y="9.4" width="6.5" height="1.8" rx="0.9" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="17.2" cy="17.2" r="4.8" fill={`url(#${ids.gold})`} />
        <path d="M17.2 14.9v4.6M14.9 17.2h4.6" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const FileSpreadsheet: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M5 2.4h8.6l4.8 4.8V20a2 2 0 01-2 2H5a2 2 0 01-2-2V4.4a2 2 0 012-2z" fill="currentColor" />
        <path d="M13.6 2.4v4.8h4.8l-4.8-4.8z" fill={`url(#${ids.gold})`} />
        <rect x="6" y="10" width="4.8" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="12" y="10" width="4.4" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.72" />
        <rect x="6" y="14.4" width="4.8" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.72" />
        <rect x="12" y="14.4" width="4.4" height="3.2" rx="0.8" fill="#FFFFFF" fillOpacity="0.88" />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 6. FAMILY, HEALTH, EDUCATION & BUILDINGS
 * ========================================================================== */

export const User: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <g transform="translate(0.6 0.8)" fill="#0D1012" fillOpacity="0.2">
          <circle cx="12" cy="7.6" r="4.2" />
          <path d="M4.5 20.5a7.5 7.5 0 0115 0H4.5z" />
        </g>
        <circle cx="12" cy="7.2" r="4.2" fill="currentColor" />
        <circle cx="12" cy="7.2" r="4.2" fill={`url(#${ids.shine})`} />
        <path d="M4.4 20.4a7.6 7.6 0 0115.2 0H4.4z" fill="currentColor" />
        <path d="M12 12.8a7.6 7.6 0 017.6 7.6H12v-7.6z" fill={`url(#${ids.shade})`} />
        <circle cx="15.8" cy="17.2" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const UserCheck: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="9.6" cy="7.4" r="4" fill="currentColor" />
        <circle cx="9.6" cy="7.4" r="4" fill={`url(#${ids.shine})`} />
        <path d="M2.4 20.2a7.2 7.2 0 0114.4 0H2.4z" fill="currentColor" fillOpacity="0.9" />
        <circle cx="17.8" cy="15.2" r="4.4" fill={`url(#${ids.gold})`} />
        <path d="M15.8 15.2l1.3 1.3 2.7-2.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </Base3dSvg>
);

export const Users: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <circle cx="16.4" cy="8.2" r="3.2" fill="currentColor" fillOpacity="0.72" />
        <path d="M12.6 19.6a5.4 5.4 0 019 0h-9z" fill="currentColor" fillOpacity="0.68" />
        <circle cx="9.4" cy="7.6" r="3.8" fill="currentColor" />
        <circle cx="9.4" cy="7.6" r="3.8" fill={`url(#${ids.shine})`} />
        <path d="M2.5 20a6.9 6.9 0 0113.8 0H2.5z" fill="currentColor" />
        <path d="M9.4 13.1a6.9 6.9 0 016.9 6.9H9.4v-6.9z" fill={`url(#${ids.shade})`} />
        <circle cx="17.4" cy="14" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const HeartPulse: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 21.4s-8.8-5.4-8.8-11.8A5.2 5.2 0 0112.6 6a5.2 5.2 0 018.8 3.6c0 6.4-8.8 11.8-8.8 11.8z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M12 20.6S3.2 15.2 3.2 8.8A5.2 5.2 0 0112 5.2a5.2 5.2 0 018.8 3.6c0 6.4-8.8 11.8-8.8 11.8z"
          fill="currentColor"
        />
        <path
          d="M12 5.2a5.2 5.2 0 018.8 3.6c0 6.4-8.8 11.8-8.8 11.8V5.2z"
          fill={`url(#${ids.shade})`}
        />
        <path
          d="M6.4 12h2.4l1.4-2.8 2.4 5.2 1.6-2.4h3.2"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="7.4" cy="7.6" r="1.2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Stethoscope: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M5.4 3.5v5.6a5.6 5.6 0 0011.2 0V3.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M11 14.7v2.4a4.4 4.4 0 008.8 0v-2.8"
          stroke="currentColor"
          strokeOpacity="0.88"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="5.4" cy="3.5" r="1.4" fill="currentColor" />
        <circle cx="16.6" cy="3.5" r="1.4" fill="currentColor" />
        <circle cx="19.8" cy="12.2" r="2.8" fill={`url(#${ids.gold})`} />
        <circle cx="19.8" cy="12.2" r="1.1" fill="#FFFFFF" />
      </>
    )}
  </Base3dSvg>
);

export const GraduationCap: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path d="M12 4.6l10.2 4.8L12 14.2 1.8 9.4 12 4.6z" fill="#0D1012" fillOpacity="0.2" transform="translate(0 0.8)" />
        <path d="M6.4 12.2v4.6c0 1.8 2.5 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-4.6L12 14.8l-5.6-2.6z" fill="currentColor" fillOpacity="0.85" />
        <path d="M12 3.8l10.2 4.8L12 13.4 1.8 8.6 12 3.8z" fill="currentColor" />
        <path d="M12 3.8l10.2 4.8L12 13.4V3.8z" fill={`url(#${ids.shade})`} />
        <path d="M20.2 9.4v5.8" stroke={`url(#${ids.gold})`} strokeWidth="2" strokeLinecap="round" />
        <circle cx="20.2" cy="16.2" r="1.6" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Building: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="4.8" y="3.2" width="14.8" height="18.6" rx="2.2" fill="#0D1012" fillOpacity="0.22" />
        <rect x="4.2" y="2.4" width="15.2" height="19" rx="2.2" fill="currentColor" />
        <rect x="12" y="2.4" width="7.4" height="19" rx="1.6" fill={`url(#${ids.shade})`} />
        <rect x="7" y="5.6" width="2.5" height="2.4" rx="0.6" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="11.5" y="5.6" width="2.5" height="2.4" rx="0.6" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="7" y="10" width="2.5" height="2.4" rx="0.6" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="11.5" y="10" width="2.5" height="2.4" rx="0.6" fill="#FFFFFF" fillOpacity="0.85" />
        <rect x="9.6" y="15.4" width="4.6" height="6" rx="1" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Building2: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3" y="8.4" width="5.4" height="13" rx="1.4" fill="currentColor" fillOpacity="0.7" />
        <rect x="15.6" y="7" width="5.4" height="14.4" rx="1.4" fill="currentColor" fillOpacity="0.78" />
        <rect x="6.5" y="3" width="11" height="18.4" rx="2" fill="currentColor" />
        <rect x="12" y="3" width="5.5" height="18.4" rx="1.5" fill={`url(#${ids.shade})`} />
        <rect x="8.6" y="6" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" fillOpacity="0.86" />
        <rect x="13" y="6" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" fillOpacity="0.72" />
        <rect x="8.6" y="10.2" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" fillOpacity="0.86" />
        <rect x="13" y="10.2" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" fillOpacity="0.72" />
        <rect x="10" y="15.6" width="4" height="5.8" rx="0.9" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const MapPin: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <ellipse cx="12" cy="20.6" rx="5.2" ry="1.6" fill="#0D1012" fillOpacity="0.22" />
        <path
          d="M12 2.4a7.4 7.4 0 00-7.4 7.4c0 5.3 7.4 10.8 7.4 10.8s7.4-5.5 7.4-10.8A7.4 7.4 0 0012 2.4z"
          fill="currentColor"
        />
        <path
          d="M12 2.4a7.4 7.4 0 017.4 7.4c0 5.3-7.4 10.8-7.4 10.8V2.4z"
          fill={`url(#${ids.shade})`}
        />
        <circle cx="12" cy="9.6" r="3.1" fill={`url(#${ids.gold})`} />
        <path d="M7.2 6.8a5.4 5.4 0 014.6-2.5" stroke={`url(#${ids.shine})`} strokeWidth="1.3" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

/* ============================================================================
 * 7. COMMUNICATION, SECURITY & SUPPORT
 * ========================================================================== */

export const Phone: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M6.4 3.6h3.2a1.4 1.4 0 011.37 1.12l.7 3.2a1.4 1.4 0 01-.58 1.46l-1.9 1.35a12.2 12.2 0 005.2 5.2l1.35-1.9a1.4 1.4 0 011.46-.58l3.2.7a1.4 1.4 0 011.12 1.37v3.2a2 2 0 01-2.18 2C9.8 20.1 3.9 14.2 4.4 5.78a2 2 0 012-2.18z"
          fill="#0D1012"
          fillOpacity="0.22"
          transform="translate(0.6 0.8)"
        />
        <path
          d="M5.8 3H9a1.4 1.4 0 011.37 1.12l.7 3.2a1.4 1.4 0 01-.58 1.46l-1.9 1.35a12.2 12.2 0 005.2 5.2l1.35-1.9a1.4 1.4 0 011.46-.58l3.2.7a1.4 1.4 0 011.12 1.37v3.2a2 2 0 01-2.18 2C9.2 19.5 3.3 13.6 3.8 5.18a2 2 0 012-2.18z"
          fill="currentColor"
        />
        <path
          d="M5.8 3H9a1.4 1.4 0 011.37 1.12l.7 3.2"
          stroke={`url(#${ids.shine})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="17.5" r="1.4" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const PhoneCall: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M5.5 3.5h3a1.3 1.3 0 011.28 1.04l.65 2.95a1.3 1.3 0 01-.54 1.36l-1.7 1.2a11.4 11.4 0 004.8 4.8l1.2-1.7a1.3 1.3 0 011.36-.54l2.95.65A1.3 1.3 0 0119.5 14.6v3a1.9 1.9 0 01-2.05 1.9C9.1 19 3.6 13.5 4.1 5.55a1.9 1.9 0 011.4-2.05z"
          fill="#0D1012"
          fillOpacity="0.2"
          transform="translate(0.5 0.7)"
        />
        <path
          d="M5 3h3a1.3 1.3 0 011.28 1.04l.65 2.95a1.3 1.3 0 01-.54 1.36l-1.7 1.2a11.4 11.4 0 004.8 4.8l1.2-1.7a1.3 1.3 0 011.36-.54l2.95.65A1.3 1.3 0 0119 14.1v3a1.9 1.9 0 01-2.05 1.9C8.6 18.5 3.1 13 3.6 5.05A1.9 1.9 0 015 3z"
          fill="currentColor"
        />
        <path d="M13.6 6.4a4 4 0 014 4" stroke={`url(#${ids.gold})`} strokeWidth="2" strokeLinecap="round" />
        <path d="M14.2 3a7 7 0 016.8 6.8" stroke="currentColor" strokeOpacity="0.72" strokeWidth="2" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Headphones: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M4.2 14v-2.4a7.8 7.8 0 0115.6 0V14"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <rect x="2.6" y="12.2" width="4.4" height="7.4" rx="2.1" fill="currentColor" />
        <rect x="17" y="12.2" width="4.4" height="7.4" rx="2.1" fill="currentColor" />
        <rect x="17" y="12.2" width="4.4" height="7.4" rx="2.1" fill={`url(#${ids.shade})`} />
        <circle cx="4.8" cy="15.8" r="1.2" fill={`url(#${ids.gold})`} />
        <circle cx="19.2" cy="15.8" r="1.2" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const Mail: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="2.8" y="5.2" width="19.4" height="14.6" rx="2.8" fill="#0D1012" fillOpacity="0.22" />
        <rect x="2.2" y="4.5" width="19.6" height="14.6" rx="2.8" fill="currentColor" />
        <rect x="2.2" y="4.5" width="19.6" height="14.6" rx="2.8" fill={`url(#${ids.shade})`} />
        <path d="M3.2 6l8.8 6.4L20.8 6" stroke="#FFFFFF" strokeOpacity="0.88" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="12.4" r="1.5" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const MessageCircle: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M12.6 3.5a9 9 0 019 9 8.8 8.8 0 01-9 8.8c-1.4 0-2.8-.34-4-.95L3.8 21.6l1.3-4.6A8.8 8.8 0 013.6 12.5a9 9 0 019-9z"
          fill="#0D1012"
          fillOpacity="0.22"
        />
        <path
          d="M12 2.8a9 9 0 019 9 8.8 8.8 0 01-9 8.8c-1.4 0-2.8-.34-4-.95L3.2 20.9l1.3-4.6A8.8 8.8 0 013 11.8a9 9 0 019-9z"
          fill="currentColor"
        />
        <path d="M12 2.8a9 9 0 019 9 8.8 8.8 0 01-9 8.8V2.8z" fill={`url(#${ids.shade})`} />
        <circle cx="8.6" cy="11.8" r="1.25" fill="#FFFFFF" />
        <circle cx="12" cy="11.8" r="1.25" fill={`url(#${ids.gold})`} />
        <circle cx="15.4" cy="11.8" r="1.25" fill="#FFFFFF" />
      </>
    )}
  </Base3dSvg>
);

export const Mic: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="8.6" y="2.6" width="7.2" height="11.2" rx="3.6" fill="#0D1012" fillOpacity="0.2" transform="translate(0.5 0.7)" />
        <rect x="8.4" y="2.4" width="7.2" height="11.2" rx="3.6" fill="currentColor" />
        <rect x="8.4" y="2.4" width="7.2" height="11.2" rx="3.6" fill={`url(#${ids.shine})`} />
        <path d="M5.4 10.6a6.6 6.6 0 0013.2 0" stroke="currentColor" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12 17.2v3.6M8.8 21h6.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="10.2" y="5.8" width="3.6" height="1.4" rx="0.7" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);

export const MicOff: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="8.4" y="2.4" width="7.2" height="11" rx="3.6" fill="currentColor" fillOpacity="0.72" />
        <path d="M5.6 10.8a6.4 6.4 0 0012.8 0" stroke="currentColor" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 17.2v3.6M9 21h6" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        <path d="M4.2 4.2l15.6 15.6" stroke={`url(#${ids.gold})`} strokeWidth="2.4" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Lock: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="4.8" y="10.4" width="15.2" height="11.4" rx="2.8" fill="#0D1012" fillOpacity="0.22" />
        <path d="M7.6 10V7.2a4.4 4.4 0 018.8 0V10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="4.2" y="9.8" width="15.6" height="11.6" rx="2.8" fill="currentColor" />
        <rect x="4.2" y="9.8" width="15.6" height="11.6" rx="2.8" fill={`url(#${ids.shade})`} />
        <circle cx="12" cy="14.8" r="1.7" fill={`url(#${ids.gold})`} />
        <rect x="11.2" y="15.5" width="1.6" height="2.6" rx="0.8" fill={`url(#${ids.gold})`} />
        <path d="M5.8 11.2h10.8" stroke={`url(#${ids.shine})`} strokeWidth="1.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Eye: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M2.4 12.6S6 6.2 12.4 6.2s10 6.4 10 6.4-3.6 6.4-10 6.4-10-6.4-10-6.4z"
          fill="#0D1012"
          fillOpacity="0.2"
        />
        <path
          d="M2 12s3.6-6.4 10-6.4S22 12 22 12s-3.6 6.4-10 6.4S2 12 2 12z"
          fill="currentColor"
        />
        <circle cx="12" cy="12" r="3.6" fill="#FFFFFF" fillOpacity="0.92" />
        <circle cx="12" cy="12" r="1.8" fill={`url(#${ids.gold})`} />
        <circle cx="10.8" cy="10.8" r="0.7" fill="#FFFFFF" />
      </>
    )}
  </Base3dSvg>
);

export const EyeOff: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M2 12s3.6-6.4 10-6.4S22 12 22 12s-3.6 6.4-10 6.4S2 12 2 12z"
          fill="currentColor"
          fillOpacity="0.68"
        />
        <circle cx="12" cy="12" r="2.8" fill="#FFFFFF" fillOpacity="0.75" />
        <path d="M4 4l16 16" stroke={`url(#${ids.gold})`} strokeWidth="2.5" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Fingerprint: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="3" y="2.6" width="18" height="18.8" rx="6" fill="currentColor" fillOpacity="0.16" />
        <path d="M6.2 10.5a6.2 6.2 0 0111.6-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M8.5 14a4.2 4.2 0 017-2.2v4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 11.4v7" stroke={`url(#${ids.gold})`} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M5.5 15.6c.4 1.6 1 3 1.8 4M18.5 13c0 2.4-.5 4.4-1.5 6" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const ScanFace: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <path
          d="M3.5 7.5V5.2a1.7 1.7 0 011.7-1.7h2.3M16.5 3.5h2.3a1.7 1.7 0 011.7 1.7v2.3M3.5 16.5v2.3a1.7 1.7 0 001.7 1.7h2.3M16.5 20.5h2.3a1.7 1.7 0 001.7-1.7v-2.3"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="9.2" cy="10" r="1.2" fill="currentColor" />
        <circle cx="14.8" cy="10" r="1.2" fill="currentColor" />
        <path d="M9 14.8a3.8 3.8 0 006 0" stroke={`url(#${ids.gold})`} strokeWidth="2.1" strokeLinecap="round" />
      </>
    )}
  </Base3dSvg>
);

export const Smartphone: React.FC<Pq3dIconProps> = (props) => (
  <Base3dSvg {...props}>
    {(ids) => (
      <>
        <rect x="5.8" y="2.8" width="13.2" height="19.4" rx="2.8" fill="#0D1012" fillOpacity="0.22" />
        <rect x="5.2" y="2" width="13.6" height="19.6" rx="2.8" fill="currentColor" />
        <rect x="5.2" y="2" width="13.6" height="19.6" rx="2.8" fill={`url(#${ids.shade})`} />
        <rect x="7.4" y="4.6" width="9.2" height="13.2" rx="1.2" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="10.2" y="19" width="3.6" height="1.4" rx="0.7" fill={`url(#${ids.gold})`} />
      </>
    )}
  </Base3dSvg>
);
