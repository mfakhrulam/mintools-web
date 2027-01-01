import type { ReactNode, SVGProps } from 'react';

export type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'download'
  | 'plus'
  | 'trash'
  | 'lock'
  | 'check'
  | 'close'
  | 'edit'
  | 'calculator';

const CONTENT: Record<IconName, ReactNode> = {
  'arrow-right': <path d="M5 12h14m0 0-5-5m5 5-5 5" />,
  'arrow-left': <path d="M19 12H5m0 0 5-5m-5 5 5 5" />,
  download: <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <path d="M4 7h16M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7m3 0-.7 12.2a1 1 0 0 1-1 .8H7.7a1 1 0 0 1-1-.8L6 7m4 4v5m4-5v5" />
  ),
  lock: <path d="M5 10h14v10H5V10ZM8 10V8a4 4 0 0 1 8 0v2M12 14v2" />,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  edit: <path d="M4 20h16M6 16l9.5-9.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L9 19H6v-3Z" />,
  calculator: <path d="M4 3h16v18H4V3ZM8 8h8M8 12h2m3 0h3M8 16h2m3 0h3" />,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name' | 'children'> {
  name: IconName;
  size?: number;
}

/** Ikon garis inline (tanpa request eksternal). Dekoratif: aria-hidden. */
export function Icon({ name, size = 18, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {CONTENT[name]}
    </svg>
  );
}
