"use client"

import { useRef } from "react"
import { Reveal, clamp, useFrame } from "./motion"

export type StackColumn = { title: string; note: string; items: string[]; core: string[] }

export default function TechStack({ columns }: { columns: StackColumn[] }) {
  const sectionRef = useRef<HTMLElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])

  // columns start staggered and settle into line as you scroll through
  useFrame((f) => {
    const el = sectionRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const p = clamp((f.vh - r.top) / (f.vh * 1.1))
    const mobile = f.vw < 768
    colRefs.current.forEach((c, i) => {
      if (c) c.style.transform = mobile ? "none" : `translate3d(0, ${(1 - p) * i * 70}px, 0)`
    })
  })

  return (
    <section id="skills" ref={sectionRef} className="px-5 py-28 sm:px-10 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex items-end justify-between gap-6">
          <Reveal>
            <h2 className="text-4xl font-medium tracking-tight sm:text-5xl">Tech Stack</h2>
          </Reveal>
          <Reveal delay={100} className="text-right text-xs leading-relaxed text-paper-dim">
            The tools behind
            <br />
            my work.
          </Reveal>
        </div>

        <div className="grid gap-12 md:grid-cols-3 md:gap-8">
          {columns.map((col, i) => (
            <div key={col.title} ref={(el) => {
              colRefs.current[i] = el
            }} className="will-change-transform">
              <Reveal delay={i * 120}>
                <div className="mb-4 h-px w-full bg-hair" />
                <h3 className="text-xl font-medium leading-tight tracking-tight">{col.title}</h3>
                <p className="mb-5 mt-2 max-w-[18rem] text-[11px] leading-relaxed text-paper-dim">{col.note}</p>
                <div className="flex flex-wrap gap-1.5">
                  {col.items.map((t) => {
                    const core = col.core.includes(t)
                    return (
                      <span
                        key={t}
                        className={`cursor-default rounded-[5px] border px-2 py-1 text-[11px] transition duration-300 hover:-translate-y-0.5 ${
                          core
                            ? "border-lime bg-lime text-on-lime"
                            : "border-hair bg-chip text-paper-dim hover:border-paper hover:bg-paper hover:text-ink"
                        }`}
                      >
                        {t}
                      </span>
                    )
                  })}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
