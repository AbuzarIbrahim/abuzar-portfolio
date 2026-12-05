"use client"

import { ArrowUpRight } from "lucide-react"
import type { PersonalInfo } from "@/types/data"
import Portrait from "./Portrait"
import { Reveal, clamp, useElementProgress } from "./motion"

export default function Hero({ data }: { data: PersonalInfo & { current: PersonalInfo["current"] & { location?: string } } }) {
  const cardRef = useElementProgress<HTMLDivElement>(
    (p, _f, el) => {
      const e = clamp(p)
      el.style.transform = `rotateY(${(1 - e) * -78}deg) translateY(${(1 - e) * 40}px)`
      el.style.opacity = String(clamp(e * 1.6))
    },
    { start: 1.05, end: 0.35 },
  )

  return (
    <section id="about" className="relative flex min-h-[100svh] items-center overflow-hidden px-5 py-28 sm:px-10 md:px-16">
      {/* cinematic backdrop: blood-red haze, the eclipse, vignette */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(224,25,43,0.24),transparent_62%)]" />
        <div className="eclipse absolute left-1/2 top-[calc(50%-min(40vh,330px))] h-[min(52vw,240px)] w-[min(52vw,240px)] -translate-x-1/2">
          <span className="eclipse-corona" />
          <span className="eclipse-ring" />
          <span className="eclipse-disc" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.5)_100%)]" />
      </div>
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-12">
        <div className="space-y-7">
          <Reveal>
            <h2 className="text-5xl font-semibold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Hi, I’m
              <br />
              {data.name.first}.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-[16rem] text-lg font-medium leading-snug">Backend Engineer &amp; Full-Stack Developer.</p>
          </Reveal>
          <Reveal delay={220} className="space-y-1 text-xs text-paper-dim">
            <div className="mb-2 text-[10px] uppercase tracking-widest text-paper-faint">Currently at</div>
            <div className="font-semibold text-paper">{data.current.company}</div>
            <div>{data.current.role}</div>
            <div>{data.current.location ?? data.status.location}</div>
            <div className="pt-2 text-paper">+ Freelance · idea → deployment, client handling</div>
          </Reveal>
        </div>

        <div className="flex justify-center" style={{ perspective: "1100px" }}>
          <div ref={cardRef} className="w-[min(72vw,300px)] will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            <Portrait photo={false} alt={`Illustration of ${data.name.first} ${data.name.last}`} className="aspect-[4/5] w-full" />
          </div>
        </div>

        <div className="space-y-6">
          <Reveal delay={150}>
            <p className="max-w-xs text-base leading-relaxed text-paper-dim">
              I specialise in <b className="font-semibold text-paper">backend systems</b> and{" "}
              <b className="font-semibold text-paper">AI automation</b>, and I work{" "}
              <b className="font-semibold text-paper">full stack</b>: Next.js &amp; React frontends, APIs, databases and
              mobile apps. I take products from <b className="font-semibold text-lime-text">idea to deployment</b> on my
              own, and handle the client side too, from the first call to launch and support.
            </p>
          </Reveal>
          <Reveal delay={250} className="flex flex-wrap gap-2">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-md bg-lime px-3.5 py-2 text-xs font-medium text-on-lime transition hover:opacity-90"
            >
              Explore projects
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {data.resume?.url && (
              <a
                href={data.resume.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-md border border-hair px-3.5 py-2 text-xs font-medium transition hover:border-paper"
              >
                Resume
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </Reveal>
          {data.status.available && (
            <Reveal delay={330} className="flex items-center gap-2 text-xs text-paper-dim">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
              </span>
              {data.status.text}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
