"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp, ArrowUpRight } from "lucide-react"
import Crowd from "./Crowd"

const EXPLORE = [
  ["About", "#about"],
  ["Stack Run", "#stack-run"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Writing", "#writing"],
  ["Contact", "#contact"],
]

/**
 * The footer sits fixed underneath the page; a transparent spacer of the same
 * height lets the content slide up and uncover it.
 */
export default function Footer({ first, full, email }: { first: string; full: string; email: string }) {
  const ref = useRef<HTMLElement>(null)
  const [h, setH] = useState(0)
  const [fits, setFits] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      setH(el.offsetHeight)
      setFits(el.offsetHeight <= window.innerHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])

  return (
    <>
      {fits && <div aria-hidden style={{ height: h }} />}
      <footer ref={ref} className={`${fits ? "fixed" : "relative"} inset-x-0 bottom-0 z-0 bg-[#0b0b0b] text-[#f1f0ec]`}>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 sm:px-10 md:grid-cols-[1.1fr_1.4fr_1fr] md:px-16">
          <div>
            <div className="text-xl font-semibold tracking-tight">
              {first}
              <span className="text-lime">.</span>
            </div>
            <div className="mt-2 text-[11px] leading-relaxed text-white/50">
              Backend Engineer &amp;
              <br />
              Full-Stack Developer.
            </div>
          </div>
          <div>
            <div className="mb-3 text-[10px] text-white/40">Explore</div>
            <div className="flex max-w-xs flex-wrap gap-x-5 gap-y-2 text-xs">
              {EXPLORE.map(([l, href]) => (
                <a key={href} href={href} className="text-white/80 transition hover:text-white">
                  {l}
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 text-[10px] text-white/40">Get in touch</div>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-white">
              {email} <ArrowUpRight className="h-3 w-3" />
            </a>
            <div className="mt-3 text-[10px] text-white/35">© 2026 {full}</div>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-end justify-between px-5 pb-4 pt-12 sm:px-10 md:px-16">
          <div className="text-3xl font-medium tracking-tight sm:text-4xl">See you around<span className="text-lime">.</span></div>
          <a href="#top" className="group inline-flex items-center gap-1 text-[11px] text-white/60 hover:text-white">
            Back to top <ArrowUp className="h-3 w-3 transition group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="relative h-[clamp(320px,58vh,620px)] overflow-hidden bg-white">
          <Crowd name={first} />
        </div>
        <div className="px-5 py-3 text-[10px] text-white/35 sm:px-10 md:px-16">Built with Next.js · the footer is the main character now.</div>
      </footer>
    </>
  )
}
