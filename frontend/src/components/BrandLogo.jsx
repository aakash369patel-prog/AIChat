import { brand } from '../brand'

const markSizes = {
  xs: { box: 'h-8 w-8 rounded-lg', jp: 'text-[10px]', ai: 'text-[6px]' },
  sm: { box: 'h-10 w-10 rounded-xl', jp: 'text-[12px]', ai: 'text-[7px]' },
  md: { box: 'h-12 w-12 rounded-xl', jp: 'text-[14px]', ai: 'text-[8px]' },
  lg: { box: 'h-[4.25rem] w-[4.25rem] rounded-2xl', jp: 'text-[1.35rem]', ai: 'text-[10px]' },
}

const titleSizes = {
  sm: 'text-sm leading-normal',
  md: 'text-lg leading-normal',
  lg: 'text-[1.75rem] leading-normal',
}

/** JP AI monogram — gradient tile with brand typography */
export function BrandMark({ size = 'sm', className = '', ...rest }) {
  const s = markSizes[size] ?? markSizes.sm
  return (
    <div
      className={`brand-mark relative flex flex-col items-center justify-center ${s.box} ${className}`}
      aria-hidden
      {...rest}
    >
      <span className={`brand-mark-jp ${s.jp}`}>
        <span className="brand-mark-letter">J</span>
        <span className="brand-mark-letter">P</span>
      </span>
      <span className={`brand-mark-ai ${s.ai}`}>AI</span>
      <Sparkle className="brand-mark-sparkle absolute right-1.5 top-1.5 h-2 w-2" />
    </div>
  )
}

function Sparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <path d="M6 0l1 3.5L10.5 5 7 6.5 6 10 5 6.5 1.5 5 5 3.5 6 0z" />
    </svg>
  )
}

export function BrandWordmark({ size = 'sm', className = '' }) {
  const textClass = titleSizes[size] ?? titleSizes.sm
  return (
    <span className={`brand-lockup-title ${textClass} ${className}`}>
      <span className="brand-word-jp">
        <span className="brand-word-letter">J</span>
        <span className="brand-word-letter">P</span>
      </span>
      <span className="brand-word-ai">AI</span>
    </span>
  )
}

export function BrandTagline({ prominent = false, className = '' }) {
  if (prominent) {
    return (
      <p className={`brand-tagline brand-tagline--prominent ${className}`}>
        <span className="brand-tagline-lead">Think Smarter.</span>
        <span className="brand-tagline-accent"> Ask Anything.</span>
      </p>
    )
  }
  return <p className={`brand-tagline ${className}`}>{brand.tagline}</p>
}

/**
 * Logo + product name. Use in sidebars, auth cards, and page headers.
 * @param {'horizontal'|'stacked'} layout
 */
export function BrandLockup({
  size = 'sm',
  layout = 'horizontal',
  showTagline = false,
  taglineProminent = false,
  className = '',
}) {
  const stacked = layout === 'stacked'
  const markSize = size === 'lg' ? 'lg' : size === 'md' ? 'md' : 'sm'
  const alignStart = showTagline && !stacked

  return (
    <div
      className={`brand-lockup flex min-w-0 ${stacked ? 'brand-lockup--stacked flex-col items-center text-center' : alignStart ? 'brand-lockup--with-tagline items-start gap-2.5' : 'items-center gap-3'} ${className}`}
    >
      <BrandMark size={markSize} className={alignStart ? 'mt-0.5' : ''} />
      <div className={`brand-lockup-text ${stacked ? 'mt-3.5' : 'min-w-0 flex-1'}`}>
        <BrandWordmark size={size === 'lg' ? 'lg' : size === 'md' ? 'md' : 'sm'} />
        {showTagline && (
          <BrandTagline
            prominent={taglineProminent}
            className={stacked ? 'mt-1.5' : 'mt-1'}
          />
        )}
      </div>
    </div>
  )
}