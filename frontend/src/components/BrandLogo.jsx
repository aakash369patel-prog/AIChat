import { brand } from '../brand'

const markSizes = {
  xs: 'h-7 w-7 rounded-lg',
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-[4.25rem] w-[4.25rem] rounded-2xl sm:h-[4.75rem] sm:w-[4.75rem]',
}

const iconScale = {
  xs: 'h-[70%] w-[70%]',
  sm: 'h-[68%] w-[68%]',
  md: 'h-[66%] w-[66%]',
  lg: 'h-[64%] w-[64%]',
}

const wordmarkSizes = {
  xs: 'text-sm',
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl sm:text-[1.65rem]',
}

function ChatBotIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <circle cx="24" cy="7" r="2" fill="currentColor" />
      <path d="M24 9v3.25" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
      <path
        fill="currentColor"
        d="M13.5 13.25h21c3.45 0 6.25 2.8 6.25 6.25v10.5c0 3.45-2.8 6.25-6.25 6.25h-3.85L18.5 41v-5.45h-5c-3.45 0-6.25-2.8-6.25-6.25v-10.5c0-3.45 2.8-6.25 6.25-6.25Z"
      />
      <ellipse cx="24" cy="24.5" rx="9.25" ry="7.25" fill="var(--brand-mark-canvas)" />
      <circle cx="19.75" cy="24.5" r="2.35" fill="currentColor" />
      <circle cx="28.25" cy="24.5" r="2.35" fill="currentColor" />
    </svg>
  )
}

/** JAKZEN AI mark: theme-aware tile (white/blue or black/white). */
export function BrandMark({ size = 'sm', className = '', ...rest }) {
  const box = markSizes[size] ?? markSizes.sm
  const icon = iconScale[size] ?? iconScale.sm

  return (
    <span
      className={`brand-mark-wrap relative inline-flex shrink-0 ${box} ${className}`}
      role="img"
      aria-label={brand.shortName}
      {...rest}
    >
      <span className="brand-mark relative flex h-full w-full items-center justify-center">
        <ChatBotIcon className={`brand-mark-icon ${icon}`} />
      </span>
    </span>
  )
}

function BrandWordmark({ sizeClass = '' }) {
  const { primary, accent } = brand.wordmark
  const letters = [...primary]

  return (
    <span
      className={`brand-lockup-wordmark brand-lockup-title min-w-0 font-semibold tracking-tight ${sizeClass}`}
      aria-label={brand.shortName}
    >
      <span className="brand-lockup-text inline-flex min-w-0 items-baseline gap-1.5" aria-hidden>
        <span className="brand-word-jp shrink-0">
          {letters.map((char, i) => (
            <span
              key={i}
              className={`brand-word-letter${i === letters.length - 1 ? ' brand-word-letter--last' : ''}`}
            >
              {char}
            </span>
          ))}
        </span>
        <span className="brand-word-ai shrink-0">{accent}</span>
      </span>
    </span>
  )
}

/**
 * App logo: icon mark + JAKZEN AI wordmark.
 * @param {'horizontal'|'stacked'} layout — centered alignment when stacked
 */
export function BrandLockup({
  size = 'sm',
  layout = 'horizontal',
  showWordmark = true,
  className = '',
}) {
  const stacked = layout === 'stacked'
  const markSize = size === 'lg' ? 'lg' : size === 'md' ? 'md' : size === 'xs' ? 'xs' : 'sm'
  const wordmark = wordmarkSizes[markSize] ?? wordmarkSizes.sm

  return (
    <div
      className={`brand-lockup flex min-w-0 items-center ${
        stacked ? 'brand-lockup--stacked flex-col gap-2' : 'brand-lockup--inline gap-2.5'
      } ${className}`}
    >
      <BrandMark size={markSize} />
      {showWordmark && <BrandWordmark sizeClass={wordmark} />}
    </div>
  )
}