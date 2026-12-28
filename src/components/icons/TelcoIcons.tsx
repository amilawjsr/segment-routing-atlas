import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
});

/* ---------------- Domain Icons (Precision Optical Grid) ---------------- */

export const IconCoreRouter: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.08" />
    <path d="M12 6.2V9.2M12 14.8V17.8M6.2 12H9.2M14.8 12H17.8" />
    <path d="M10.5 7.7L12 6.2L13.5 7.7" />
    <path d="M10.5 16.3L12 17.8L13.5 16.3" />
    <path d="M7.7 10.5L6.2 12L7.7 13.5" />
    <path d="M16.3 10.5L17.8 12L16.3 13.5" />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
  </svg>
);

export const IconEdgePE: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="12,3 20.5,7.8 20.5,16.2 12,21 3.5,16.2 3.5,7.8" fill="currentColor" fillOpacity="0.08" />
    <path d="M3.5 7.8L12 12.6L20.5 7.8" />
    <path d="M12 12.6V21" />
    <path d="M8.5 6.8L12 8.8L15.5 6.8" strokeWidth="1.2" />
  </svg>
);

export const IconAsicDie: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" fillOpacity="0.10" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
    <path d="M9 3V6M12 3V6M15 3V6M9 18V21M12 18V21M15 18V21" />
    <path d="M3 9H6M3 12H6M3 15H6M18 9H21M18 12H21M18 15H21" />
  </svg>
);

export const IconOpticalRoadm: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="12,4 20,18.5 4,18.5" fill="currentColor" fillOpacity="0.08" />
    <path d="M2 13L8.2 11.2" />
    <path d="M15.8 10L22 7.5" />
    <path d="M16.4 12H22" />
    <path d="M17.2 14.2L22 16.5" />
  </svg>
);

export const IconPluggableZR: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="8" width="13" height="8" rx="1.5" fill="currentColor" fillOpacity="0.09" />
    <path d="M16 10H20V14H16" />
    <path d="M6.5 11H12.5M6.5 13H10.5" strokeWidth="1.2" />
    <path d="M20 12H22" />
  </svg>
);

export const IconPacketMpls: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="4" y="5" width="16" height="4" rx="1" fill="currentColor" fillOpacity="0.22" />
    <rect x="4" y="10.5" width="16" height="4" rx="1" fill="currentColor" fillOpacity="0.10" />
    <rect x="4" y="16" width="16" height="3.5" rx="1" />
    <path d="M14 5V9M14 10.5V14.5" strokeWidth="1.1" />
  </svg>
);

export const IconPacketSrv6: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="4.5" width="18" height="15" rx="2" fill="currentColor" fillOpacity="0.07" />
    <path d="M3 9H21M3 13.5H21" />
    <path d="M10 9V19.5" strokeWidth="1.2" />
    <circle cx="6.5" cy="6.75" r="0.9" fill="currentColor" stroke="none" />
    <path d="M13 11.2H18M13 16.5H18" strokeWidth="1.2" />
  </svg>
);

export const IconPacketUsid: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2.5" y="7" width="19" height="10" rx="2" fill="currentColor" fillOpacity="0.08" />
    <path d="M7.5 7V17M11 7V17M14.5 7V17M18 7V17" strokeWidth="1.2" />
    <path d="M10 4L7.5 6.2L12.5 6.2" strokeWidth="1.2" />
    <path d="M15.5 20H8.5M8.5 20L10.5 18.2M8.5 20L10.5 21.8" strokeWidth="1.3" />
  </svg>
);

export const IconGNodeB: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 20V8" />
    <path d="M8.5 20H15.5" />
    <circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" />
    <path d="M8.5 9.8A4.8 4.8 0 0 1 8.5 4.2" />
    <path d="M15.5 4.2A4.8 4.8 0 0 1 15.5 9.8" />
    <path d="M6 12A8.2 8.2 0 0 1 6 2" strokeWidth="1.2" />
    <path d="M18 2A8.2 8.2 0 0 1 18 12" strokeWidth="1.2" />
  </svg>
);

export const IconUpfCore: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 12H19" />
    <path d="M12 5V19" />
    <rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor" fillOpacity="0.08" />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" fillOpacity="0.22" />
  </svg>
);

export const IconSlicePlane: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="12,3 21,7.5 12,12 3,7.5" fill="currentColor" fillOpacity="0.18" />
    <polyline points="3,12 12,16.5 21,12" />
    <polyline points="3,16.5 12,21 21,16.5" />
  </svg>
);

export const IconDataCenterClos: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="4" width="6.5" height="3.5" rx="1" fill="currentColor" fillOpacity="0.14" />
    <rect x="14" y="4" width="6.5" height="3.5" rx="1" fill="currentColor" fillOpacity="0.14" />
    <rect x="2.5" y="16.5" width="5" height="3.5" rx="1" />
    <rect x="9.5" y="16.5" width="5" height="3.5" rx="1" />
    <rect x="16.5" y="16.5" width="5" height="3.5" rx="1" />
    <path d="M6.75 7.5L5 16.5M6.75 7.5L12 16.5M6.75 7.5L19 16.5" strokeWidth="1.1" />
    <path d="M17.25 7.5L5 16.5M17.25 7.5L12 16.5M17.25 7.5L19 16.5" strokeWidth="1.1" />
  </svg>
);

export const IconIetfRfc: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="6.5" cy="17.5" r="2.2" fill="currentColor" fillOpacity="0.14" />
    <circle cx="17.5" cy="6.5" r="2.2" fill="currentColor" fillOpacity="0.14" />
    <circle cx="17.5" cy="17.5" r="2.2" />
    <circle cx="6.5" cy="6.5" r="2.2" />
    <path d="M8.7 6.5H15.3M8.2 15.8L15.8 8.2M8.7 17.5H15.3" strokeWidth="1.25" />
  </svg>
);

export const IconIndustrySplit: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 20V12.5" />
    <path d="M12 12.5L6.5 6.5M12 12.5L17.5 6.5" />
    <path d="M4.5 8.5V4.5H8.5" />
    <path d="M15.5 4.5H19.5V8.5" />
    <circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconTiLfa: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="4.5" cy="12" r="2" fill="currentColor" fillOpacity="0.2" />
    <circle cx="19.5" cy="12" r="2" fill="currentColor" fillOpacity="0.2" />
    <path d="M6.5 12H9.5M14.5 12H17.5" strokeDasharray="1.5 2" />
    <path d="M10.5 10.5L13.5 13.5M13.5 10.5L10.5 13.5" strokeWidth="1.4" />
    <path d="M5.5 10.2C8 4.2 16 4.2 18.5 10.2" />
    <path d="M15.8 6.8L18.4 10.1L19.4 6.1" strokeWidth="1.2" />
  </svg>
);

export const IconAtlasMap: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.07" />
    <circle cx="8" cy="9" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="16" cy="10" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none" />
    <path d="M9.4 9.2L14.5 9.8M8.8 10.3L11.2 14.3M15.1 11.2L12.8 14.3" strokeWidth="1.2" />
  </svg>
);

/* ---------------- Precision UI / Camera Icons ---------------- */

export const IconZoomIn: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M11 8.5V13.5M8.5 11H13.5M16 16L20 20" />
  </svg>
);

export const IconZoomOut: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M8.5 11H13.5M16 16L20 20" />
  </svg>
);

export const IconResetView: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" />
    <circle cx="12" cy="12" r="2" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const IconPlay: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="7,5 19,12 7,19" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const IconPause: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" fillOpacity="0.2" />
    <rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const IconStepForward: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="5,5.5 14.5,12 5,18.5" fill="currentColor" fillOpacity="0.18" />
    <path d="M18 5.5V18.5" strokeWidth="1.8" />
  </svg>
);

export const IconPrev: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M15 5L8 12L15 19" />
  </svg>
);

export const IconNext: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M9 5L16 12L9 19" />
  </svg>
);

export const IconBack: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19 12H5M11 6L5 12L11 18" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 6L18 18M18 6L6 18" />
  </svg>
);

export const IconSunPaper: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.18" />
    <path d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M18.4 5.6L17 7M7 17L5.6 18.4" />
  </svg>
);

export const IconMoonBlueprint: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5A7.5 7.5 0 1 0 19.5 14.5Z" fill="currentColor" fillOpacity="0.18" />
  </svg>
);

export const IconLinkCut: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 12H8M16 12H21" />
    <path d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5" strokeWidth="1.7" />
  </svg>
);

export const IconArrowRight: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 12H19M13.5 6.5L19 12L13.5 17.5" />
  </svg>
);
