import type { CSSProperties, ReactNode } from 'react'
import type { Theme } from '../../../shared/types'

interface SlideFrameProps {
  theme: Theme
  /** Optional accent override (per round). Falls back to theme.accentColor. */
  accent?: string
  children: ReactNode
  /** Extra inline style or class for the inner content area. */
  className?: string
}

/**
 * Common slide wrapper.
 * - Locks aspect ratio at 16:9
 * - Establishes a `container` so children can use `cqi` units for fluid scaling
 * - Applies theme background + text color + font family
 * - Optionally paints decorative circles in the corners (theme.decorations)
 */
export default function SlideFrame({
  theme,
  accent,
  children,
  className = ''
}: SlideFrameProps): JSX.Element {
  const accentColor = accent ?? theme.accentColor
  const wrapperStyle: CSSProperties = {
    background: theme.bgColor,
    color: theme.textColor,
    fontFamily: theme.fontFamily,
    aspectRatio: '16 / 9',
    containerType: 'inline-size'
  }

  return (
    <div
      className="relative isolate w-full overflow-hidden rounded-lg"
      style={wrapperStyle}
    >
      {theme.decorations !== 'none' && (
        <>
          <span
            className="pointer-events-none absolute -left-[10cqi] -top-[10cqi] -z-10 block rounded-full"
            style={{
              width: '30cqi',
              height: '30cqi',
              background: accentColor,
              opacity: 0.18
            }}
          />
          <span
            className="pointer-events-none absolute -right-[8cqi] -bottom-[8cqi] -z-10 block rounded-full"
            style={{
              width: '24cqi',
              height: '24cqi',
              background: accentColor,
              opacity: 0.12
            }}
          />
        </>
      )}
      <div className={`relative z-0 flex h-full w-full flex-col p-[5cqi] ${className}`}>
        {children}
      </div>
    </div>
  )
}

interface AccentBadgeProps {
  accent: string
  children: ReactNode
}

/** Small pill used for "Round N" / "Question N" labels at the top of slides. */
export function AccentBadge({ accent, children }: AccentBadgeProps): JSX.Element {
  return (
    <span
      className="inline-block rounded-full px-[2cqi] py-[0.5cqi] font-medium uppercase tracking-widest"
      style={{
        background: accent,
        color: '#0a0a0a',
        fontSize: '1.8cqi',
        letterSpacing: '0.25cqi'
      }}
    >
      {children}
    </span>
  )
}
