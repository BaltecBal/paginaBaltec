// Category icons — small, professional line-art SVGs.
// Each icon is 48x48 viewBox and uses currentColor (so navy-800 by default,
// accent on hover, or any other class). They live in /src/components/CategoryIcon.tsx
// rather than the data file because they are presentation, not data.

import type { ReactElement } from 'react';

interface IconProps {
  className?: string;
}

/**
 * Point at `r` from the center. Rounded: Node (which writes the HTML) and the
 * browser disagree in the last decimal, and React would see another drawing.
 */
const at = (r: number, rad: number): string =>
  `${(24 + r * Math.cos(rad)).toFixed(2)} ${(24 + r * Math.sin(rad)).toFixed(2)}`;

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const BornerasIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Block base */}
    <rect x="8" y="14" width="32" height="20" rx="1" {...stroke} />
    {/* Terminal posts */}
    <circle cx="14" cy="20" r="1.5" {...stroke} />
    <circle cx="14" cy="28" r="1.5" {...stroke} />
    <circle cx="24" cy="20" r="1.5" {...stroke} />
    <circle cx="24" cy="28" r="1.5" {...stroke} />
    <circle cx="34" cy="20" r="1.5" {...stroke} />
    <circle cx="34" cy="28" r="1.5" {...stroke} />
    {/* Wires */}
    <line x1="14" y1="6" x2="14" y2="18" {...stroke} />
    <line x1="14" y1="30" x2="14" y2="42" {...stroke} />
    <line x1="34" y1="6" x2="34" y2="18" {...stroke} />
    <line x1="34" y1="30" x2="34" y2="42" {...stroke} />
  </svg>
);

export const CajasIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Box body */}
    <rect x="6" y="14" width="36" height="24" rx="1.5" {...stroke} />
    {/* Lid line */}
    <line x1="6" y1="22" x2="42" y2="22" {...stroke} />
    {/* Conduit entries */}
    <rect x="14" y="9" width="3" height="5" {...stroke} />
    <rect x="31" y="9" width="3" height="5" {...stroke} />
    {/* Screw */}
    <circle cx="12" cy="30" r="0.8" fill="currentColor" />
    <circle cx="36" cy="30" r="0.8" fill="currentColor" />
  </svg>
);

export const CapacitoresIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Cylinder body */}
    <rect x="16" y="10" width="16" height="28" rx="1" {...stroke} />
    {/* Top stripe */}
    <line x1="16" y1="16" x2="32" y2="16" {...stroke} />
    {/* Leads */}
    <line x1="20" y1="10" x2="20" y2="6" {...stroke} />
    <line x1="28" y1="10" x2="28" y2="6" {...stroke} />
    {/* Polarity marker */}
    <line x1="18" y1="22" x2="22" y2="22" {...stroke} />
    <line x1="20" y1="20" x2="20" y2="24" {...stroke} />
    {/* + mark */}
    <line x1="26" y1="22" x2="30" y2="22" {...stroke} />
  </svg>
);

export const ImpulsoresIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Center hub */}
    <circle cx="24" cy="24" r="3" {...stroke} />
    <circle cx="24" cy="24" r="1" fill="currentColor" />
    {/* 6 curved blades */}
    {[0, 60, 120, 180, 240, 300].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return <path key={deg} d={`M${at(3, rad)} Q${at(14, rad - 0.5)} ${at(16, rad - 0.3)}`} {...stroke} />;
    })}
  </svg>
);

export const TurbinasIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Outer ring */}
    <circle cx="24" cy="24" r="16" {...stroke} />
    {/* Inner hub */}
    <circle cx="24" cy="24" r="3" {...stroke} />
    <circle cx="24" cy="24" r="1" fill="currentColor" />
    {/* 8 radial blades */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return <path key={deg} d={`M${at(3, rad)} L${at(14, rad)}`} {...stroke} />;
    })}
    {/* Center shaft */}
    <line x1="24" y1="38" x2="24" y2="44" {...stroke} />
  </svg>
);

export const VentiladoresIcon = ({ className }: IconProps): ReactElement => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* 5 curved fan blades (asymmetric like a real fan) */}
    {[0, 72, 144, 216, 288].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return <path key={deg} d={`M${at(4, rad)} Q${at(10, rad + 1)} ${at(16, rad)}`} {...stroke} />;
    })}
    {/* Center hub */}
    <circle cx="24" cy="24" r="2.5" {...stroke} />
    <circle cx="24" cy="24" r="0.8" fill="currentColor" />
  </svg>
);

export const CategoryIcon = ({
  categoryId,
  className,
}: {
  categoryId: string;
  className?: string;
}): ReactElement => {
  // First slug segment: matches both the bundled short ids ("cajas") and the
  // live catalog's full slugs ("cajas-de-conexion-y-cubrecapacitor").
  switch (categoryId.split('-')[0]) {
    case 'borneras':
      return <BornerasIcon className={className} />;
    case 'cajas':
      return <CajasIcon className={className} />;
    case 'capacitores':
      return <CapacitoresIcon className={className} />;
    case 'impulsores':
      return <ImpulsoresIcon className={className} />;
    case 'turbinas':
      return <TurbinasIcon className={className} />;
    case 'ventiladores':
      return <VentiladoresIcon className={className} />;
    default:
      return <CajasIcon className={className} />;
  }
};
