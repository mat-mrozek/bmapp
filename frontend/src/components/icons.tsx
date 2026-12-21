/**
 * The dashboard's pictograms and action icons, drawn inline.
 *
 * Inline SVG for the same reason as the flags: about fifteen glyphs do not
 * justify an icon library. Every one is decorative - a caption or a heading
 * always sits beside it - so each is hidden from assistive technology, and
 * each is drawn in `currentColor`, inheriting the contrast its caption is
 * already held to.
 */
import type { ReactNode, SVGProps } from 'react';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'>;

function Glyph({
  children,
  viewBox = '0 0 24 24',
  size = 16,
  ...props
}: IconProps & { children: ReactNode; viewBox?: string; size?: number }) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </Glyph>
  );
}

export function PeopleIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14.2c3.2-.4 6 1.4 6 4.8" />
    </Glyph>
  );
}

export function FunnelIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M3.5 4.5h17l-6.5 8v6l-4 2v-8z" />
    </Glyph>
  );
}

/** Prepare data. */
export function ClipboardIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="5" y="4.5" width="14" height="16.5" rx="2" />
      <path d="M9 4.5V3h6v1.5M8.5 11h7M8.5 15h5" />
    </Glyph>
  );
}

/** The pulse check. */
export function PulseIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M2.5 12h4l2.5-6 4 12 2.5-6h6" />
    </Glyph>
  );
}

export function ProblemIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M12 3.5 21.5 20h-19z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </Glyph>
  );
}

export function TaskIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="m8 12.5 3 3 5-6.5" />
    </Glyph>
  );
}

export function ArchiveIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="3" y="4" width="18" height="4.5" rx="1" />
      <path d="M5 8.5V20h14V8.5M10 12.5h4" />
    </Glyph>
  );
}

/** A board's metric settings: sliders. */
export function SettingsIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </Glyph>
  );
}

/** A team's board: tiles on a board. */
export function BoardIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M3.5 10h17M12 10v10" />
    </Glyph>
  );
}

/** Move one place up. */
export function ArrowUpIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M12 19.5v-15M5.5 11 12 4.5l6.5 6.5" />
    </Glyph>
  );
}

/** Move one place down. */
export function ArrowDownIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M12 4.5v15M5.5 13l6.5 6.5 6.5-6.5" />
    </Glyph>
  );
}

/** An expandable panel: points right when closed, rotated down by its caller when open. */
export function ChevronRightIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M9 5.5 15.5 12 9 18.5" />
    </Glyph>
  );
}

/** A history of versions: a clock turning back. */
export function HistoryIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
      <path d="M3.5 4v4h4M12 7.5V12l3 2" />
    </Glyph>
  );
}

/** Change what something is called or how it is set up: a pencil. */
export function EditIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </Glyph>
  );
}

/** A threshold: a gauge with its needle. */
export function GaugeIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path d="M12 17l4-5.5M7 17h10" />
    </Glyph>
  );
}

/** Bring back what was retired: an arrow turning back. */
export function RestoreIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M4.5 9.5h10a5 5 0 0 1 0 10H9" />
      <path d="M8.5 5.5l-4 4 4 4" />
    </Glyph>
  );
}

/** Delete for good: a bin. */
export function TrashIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M4 6.5h16M9.5 6.5V4h5v2.5M6 6.5l1 13.5h10l1-13.5M10 10.5v6M14 10.5v6" />
    </Glyph>
  );
}

/** Take off this board only: a broken link. */
export function UnlinkIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M10 6.5 11.5 5a4 4 0 0 1 5.7 5.7L15.5 12.5M14 17.5 12.5 19a4 4 0 0 1-5.7-5.7l1.7-1.8" />
      <path d="M4 4l3 3M20 20l-3-3" />
    </Glyph>
  );
}

/** Add something new. */
export function PlusIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M12 5v14M5 12h14" />
    </Glyph>
  );
}

/** A drag handle: two rows of three dots, lying flat. */
export function GripIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      {[6, 12, 18].flatMap((x) =>
        [9, 15].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill="currentColor" />),
      )}
    </Glyph>
  );
}

/** A group of metrics: a folder. */
export function FolderIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M3.5 6.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
    </Glyph>
  );
}

/** A project's metric: a briefcase. */
export function ProjectIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
      <path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 13h17" />
    </Glyph>
  );
}

/** A product's metric: a box. */
export function ProductIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />
    </Glyph>
  );
}

/** A derived metric: a sigma. */
export function DerivedIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M17 5H7l6 7-6 7h10" />
    </Glyph>
  );
}

/**
 * A custom metric: one slider, a number the team sets itself. Not a pencil,
 * which would read as the ✎ marking a colour set by hand.
 */
export function CustomIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M4 12h3.5M12.5 12H20" />
      <circle cx="10" cy="12" r="2.5" />
    </Glyph>
  );
}
