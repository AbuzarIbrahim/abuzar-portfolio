"use client"

import { Reveal, useInView } from "./motion"

export type TimelineItem = {
  badge?: string
  period: string
  title: string
  org: string
  meta?: string
  text?: string
}

export default function Experience({ items }: { items: TimelineItem[] }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.25 })
  const n = items.length
  // node positions in a 1000 x 120 box; alternate high / low
  const pts = items.map((_, i) => [((i + 0.5) / n) * 1000, i % 2 === 0 ? 22 : 92] as const)
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M ${x - 70} ${y} L ${x} ${y}`
    const [px, py] = pts[i - 1]
    const mx = (px + x) / 2
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`
  }, "")

  return (
    <section id="experience" className="px-5 py-28 sm:px-10 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 flex items-end justify-between gap-6">
          <Reveal>
            <h2 className="text-4xl font-medium tracking-tight sm:text-5xl">Experience.</h2>
          </Reveal>
          <Reveal delay={100} className="text-right text-xs leading-relaxed text-paper-dim">
            Current work.
            <br />
            Back to the foundations.
          </Reveal>
        </div>

        {/* desktop: wave timeline */}
        <div ref={ref} className={`relative hidden lg:block ${inView ? "is-in" : ""}`}>
          <svg viewBox="0 0 1000 120" className="h-[120px] w-full overflow-visible" preserveAspectRatio="none" aria-hidden>
            <path d={d} pathLength={1} className="draw-path" style={{ ["--len" as string]: 1 }} stroke="var(--paper)" strokeOpacity={0.55} strokeWidth={1.2} fill="none" vectorEffect="non-scaling-stroke" />
          </svg>
          {pts.map(([x, y], i) => (
            <span
              key={i}
              className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper transition duration-700 ${
                i === 0 ? "h-5 w-5 border-lime bg-lime shadow-[0_0_16px_#e0192b]" : "h-4 w-4 bg-ink"
              } ${inView ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}
              style={{ left: `${x / 10}%`, top: y, transitionDelay: `${300 + i * 380}ms` }}
            >
              {i !== 0 && <span className="h-1 w-1 rounded-full bg-paper" />}
              {i === 0 && <span className="absolute inset-0 animate-ping rounded-full border border-lime opacity-60" />}
            </span>
          ))}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` }}>
            {items.map((it, i) => (
              <div
                key={it.title}
                className={`px-3 transition duration-700 ${inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ marginTop: i % 2 === 0 ? 0 : 56, transitionDelay: `${450 + i * 380}ms` }}
              >
                <Entry it={it} />
              </div>
            ))}
          </div>
        </div>

        {/* mobile: vertical rail */}
        <div className="relative space-y-10 border-l border-hair pl-6 lg:hidden">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 80} className="relative">
              <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border border-paper ${i === 0 ? "border-lime bg-lime" : "bg-ink"}`} />
              <Entry it={it} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Entry({ it }: { it: TimelineItem }) {
  return (
    <div className="max-w-[15rem]">
      {it.badge && (
        <span className="mb-2 inline-block rounded-[4px] bg-lime px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-on-lime">{it.badge}</span>
      )}
      <div className="text-[10px] text-paper-faint">{it.period}</div>
      <h3 className="mt-1 text-lg font-medium leading-tight tracking-tight">{it.title}</h3>
      <div className="mt-2 text-xs font-semibold">{it.org}</div>
      {it.meta && <div className="text-[11px] text-paper-faint">{it.meta}</div>}
      {it.text && <p className="mt-2 text-[11px] leading-relaxed text-paper-dim">{it.text}</p>}
    </div>
  )
}
