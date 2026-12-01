/**
 * The shield logo mark. A plain <img>: the image optimizer is off and the files are already
 * sized (64 px for 1x screens, 128 px for 2x). Pass an alt only where the logo isn't decorative.
 */
export function LogoMark({ alt = '', className = '' }: { alt?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image is disabled for this site on purpose
    <img
      src="/brand/logo-mark-64.png"
      srcSet="/brand/logo-mark-64.png 1x, /brand/logo-mark-128.png 2x"
      width={40}
      height={40}
      alt={alt}
      decoding="async"
      className={`h-10 w-10 shrink-0 ${className}`}
    />
  )
}

/** The daybreak line: a horizon rule with a half-risen sun. Used as the page's one structural device. */
export function Horizon({ light = false, animate = false }: { light?: boolean; animate?: boolean }) {
  const line = light ? 'bg-white/40' : 'bg-falaq/25'
  return (
    <div className="relative h-5" aria-hidden="true">
      <div className={`absolute bottom-0 left-0 right-0 h-px origin-left ${line} ${animate ? 'animate-daybreak' : ''}`} />
      <div className={`absolute bottom-0 left-0 h-[10px] w-5 rounded-t-full bg-signal ${animate ? 'animate-rise' : ''}`} />
    </div>
  )
}

export function SectionHead({ title, intro, light = false }: { title: string; intro?: string; light?: boolean }) {
  return (
    <div className="mb-12 md:mb-16">
      <Horizon light={light} />
      <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-end">
        <h2 className={`font-display text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.04] ${light ? 'text-white' : 'text-falaq'}`}>{title}</h2>
        {intro && <p className={`max-w-[46ch] text-lg leading-relaxed ${light ? 'text-white/75' : 'text-ink'}`}>{intro}</p>}
      </div>
    </div>
  )
}
