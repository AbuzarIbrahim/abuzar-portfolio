"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, X } from "lucide-react"
import type { Projects as ProjectsData } from "@/types/data"
import { Reveal } from "./motion"

type Project = ProjectsData["projects"][number]

function Folder({ p, onOpen }: { p: Project; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="folder group relative block aspect-[5/4] w-full text-left outline-none" aria-label={`Open ${p.title} case study`}>
      {/* back + tab */}
      <div className="absolute left-0 top-[4%] h-[14%] w-[38%] rounded-t-lg bg-ink-3" />
      <div className="absolute inset-x-0 bottom-0 top-[12%] rounded-lg rounded-tl-none bg-ink-3" />

      {/* papers */}
      <div className="paper paper-1 absolute left-[8%] right-[18%] top-[16%] h-[55%] rounded-md border border-hair bg-ink-2 p-2">
        <div className="mb-1 h-1 w-1/2 rounded bg-paper-faint" />
        <div className="h-1 w-2/3 rounded bg-hair" />
      </div>
      <div className="paper paper-2 absolute left-[22%] right-[8%] top-[18%] h-[55%] rounded-md bg-[#f3f2ee] p-2 shadow-md">
        <div className="mb-1 h-1 w-2/5 rounded bg-black/40" />
        <div className="mb-1 h-1 w-3/4 rounded bg-black/15" />
        <div className="h-1 w-1/2 rounded bg-black/15" />
      </div>
      <div className="paper paper-3 absolute left-[14%] right-[30%] top-[22%] h-[50%] rounded-md border border-hair bg-ink p-2">
        <div className="font-mono text-[8px] leading-tight text-paper-faint">{p.tech.slice(0, 3).join(" · ")}</div>
      </div>

      {/* front */}
      <div className="folder-front absolute inset-x-0 bottom-0 h-[64%] rounded-lg border border-hair bg-gradient-to-b from-ink-2/85 to-ink-3/95 p-3 shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <div className="flex h-full items-end justify-between gap-2">
          <span className="text-sm font-semibold leading-tight sm:text-base">{p.title}</span>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-[5px] bg-paper text-ink transition group-hover:rotate-45 group-hover:bg-lime group-hover:text-on-lime">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  )
}

function CaseStudy({ p, onClose }: { p: Project; onClose: () => void }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const r = requestAnimationFrame(() => setShow(true))
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      cancelAnimationFrame(r)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={p.title}>
      <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition duration-500 ${show ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        className={`relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-hair bg-ink-2 p-6 shadow-2xl transition duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:rounded-2xl sm:p-8 ${
          show ? "translate-y-0 scale-100 opacity-100" : "translate-y-10 scale-[0.97] opacity-0"
        }`}
      >
        <button onClick={onClose} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg border border-hair text-paper-dim hover:text-paper" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="font-mono text-[10px] uppercase tracking-widest text-paper-faint">
          {p.year} · {p.status}
        </div>
        <h3 className="mt-2 text-3xl font-semibold tracking-tight">{p.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-paper-dim">{p.description}</p>

        <div className="mt-6 space-y-5">
          {(
            [
              ["The problem", p.problem],
              ["The hard part", p.challenge],
              ["What I did", p.solution],
            ] as const
          ).map(([k, val], i) => (
            <div key={k} className="grid gap-1 border-t border-hair pt-4 sm:grid-cols-[130px_1fr] sm:gap-4">
              <div className="font-mono text-[10px] uppercase tracking-widest text-paper-faint">
                0{i + 1} — {k}
              </div>
              <p className="text-sm leading-relaxed">{val}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {p.tech.map((t) => (
            <span key={t} className="rounded-[5px] border border-hair bg-chip px-2 py-1 text-[11px] text-paper-dim">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-7 flex gap-2">
          {p.liveUrl && (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-lime px-3.5 py-2 text-xs font-medium text-on-lime">
              Visit live site <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          {p.githubUrl && (
            <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border border-hair px-3.5 py-2 text-xs font-medium">
              Code <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Projects({ data, github }: { data: ProjectsData; github?: string }) {
  const [open, setOpen] = useState<Project | null>(null)

  return (
    <section id="projects" className="px-5 py-28 sm:px-10 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-6">
          <Reveal>
            <h2 className="text-4xl font-medium leading-[1.02] tracking-tight sm:text-5xl">
              Featured
              <br />
              Projects
            </h2>
          </Reveal>
          {github && (
            <Reveal delay={100}>
              <a href={github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-paper-dim hover:text-paper">
                GitHub <ArrowUpRight className="h-3 w-3" />
              </a>
            </Reveal>
          )}
        </div>
        <Reveal delay={150}>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-paper-dim">
            Production work across SaaS, fintech, legal-tech and AI. Open a folder to read the case study.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-5">
          {data.projects.map((p, i) => (
            <Reveal key={p.title} delay={(i % 4) * 90}>
              <Folder p={p} onOpen={() => setOpen(p)} />
              <div className="mt-3 flex items-start justify-between gap-2 text-[10px] leading-snug">
                <span className="text-paper-faint">
                  {p.tech[0]} · {p.status}
                </span>
                {p.liveUrl ? (
                  <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 font-medium text-paper-dim hover:text-paper">
                    View project ↗
                  </a>
                ) : (
                  <button onClick={() => setOpen(p)} className="shrink-0 font-medium text-paper-dim hover:text-paper">
                    Read case study ↗
                  </button>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {open && <CaseStudy p={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
