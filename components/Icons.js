export function BrandLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2 6H14" stroke="currentColor" strokeWidth="1.5" />
      <rect x="5" y="8.5" width="6" height="2" rx="0.5" fill="var(--accent)" />
    </svg>
  );
}

const Svg = ({ size = 18, children, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const SunIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Svg>
);

export const MoonIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </Svg>
);

export const GlobeIcon = ({ size = 18, className }) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </Svg>
);

export const FolderSharedIcon = ({ size = 18, className }) => (
  <Svg size={size} className={className}>
    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <circle cx="12" cy="12" r="2" />
    <path d="M8.5 17a3.5 3.5 0 0 1 7 0" />
  </Svg>
);

export const LockIcon = ({ size = 16, className }) => (
  <Svg size={size} className={className}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Svg>
);

export const LockOpenIcon = ({ size = 16, className }) => (
  <Svg size={size} className={className}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 7.5-2" />
  </Svg>
);

export const LogoutIcon = ({ size = 16 }) => (
  <Svg size={size}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10" />
  </Svg>
);

export const SearchIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Svg>
);

export const CloseIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M18 6L6 18M6 6l12 12" />
  </Svg>
);

export const ArrowBackIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </Svg>
);

export const FolderIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Svg>
);

export const FolderOpenIcon = ({ size = 20 }) => (
  <Svg size={size}>
    <path d="M5 19h14a2 2 0 0 0 1.9-1.4l2-7A1.5 1.5 0 0 0 21.5 9H8a2 2 0 0 0-1.9 1.4L4 18a1 1 0 0 0 1 1z" />
    <path d="M4 17V6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v1" />
  </Svg>
);

export const CreateFolderIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M12 10v6M9 13h6" />
  </Svg>
);

export const UploadFileIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M12 17v-6M9 14l3-3 3 3" />
  </Svg>
);

export const CloudUploadIcon = ({ size = 20 }) => (
  <Svg size={size}>
    <path d="M7 18a4.5 4.5 0 0 1-.8-8.9A5.5 5.5 0 0 1 17 10a4 4 0 0 1 .5 8H16" />
    <path d="M12 20v-7M9 16l3-3 3 3" />
  </Svg>
);

export const DownloadIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M12 4v11M8 11l4 4 4-4M4 19h16" />
  </Svg>
);

export const LinkIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.5 1.5" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.5-1.5" />
  </Svg>
);

export const MoreVertIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <circle cx="12" cy="5" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
    <circle cx="12" cy="19" r="1" fill="currentColor" />
  </Svg>
);

export const EditIcon = ({ size = 16 }) => (
  <Svg size={size}>
    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </Svg>
);

export const DeleteIcon = ({ size = 16 }) => (
  <Svg size={size}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Svg>
);

export const CheckCircleIcon = ({ size = 16 }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9 12l2 2 4-4" />
  </Svg>
);

export const ErrorIcon = ({ size = 16 }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4M12 16h.01" />
  </Svg>
);

export const EyeIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const EyeOffIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M17.94 17.94A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" />
  </Svg>
);

export const DocIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </Svg>
);

export const TableChartIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M9 10v10" />
  </Svg>
);

export const ImageIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="M21 16l-5-5-6 6-3-3-4 4" />
  </Svg>
);

export const ArchiveZipIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M12 10v6M10 12h2M12 14h2" />
  </Svg>
);

export const AudioIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </Svg>
);

export const VideoIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <rect x="2" y="5" width="14" height="14" rx="2" />
    <path d="M16 10l6-3v10l-6-3z" />
  </Svg>
);

export const CodeIcon = ({ size = 18 }) => (
  <Svg size={size}>
    <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
  </Svg>
);
