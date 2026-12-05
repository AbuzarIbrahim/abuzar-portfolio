"use client"

import { useState, type FormEvent } from "react"
import { ArrowUpRight, Check, Copy, Github, Linkedin } from "lucide-react"
import type { PersonalInfo } from "@/types/data"
import { Reveal } from "./motion"

const ICONS: Record<string, typeof Github> = { GitHub: Github, LinkedIn: Linkedin }

export default function LetsTalk({ data }: { data: PersonalInfo }) {
  const [copied, setCopied] = useState(false)
  const email = data.contact.email

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  }

  const draft = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get("name") || "").trim()
    const from = String(f.get("email") || "").trim()
    const msg = String(f.get("message") || "").trim()
    const subject = `Hello from ${name || "your portfolio"}`
    const body = `${msg}\n\n— ${name}${from ? ` (${from})` : ""}`
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const field =
    "w-full border-0 border-b border-hair bg-transparent px-0 pb-2 pt-1 text-sm text-paper placeholder:text-paper-faint outline-none transition focus:border-paper"

  return (
    <section id="contact" className="px-5 pb-36 pt-28 sm:px-10 md:px-16">
      <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-2">
        <div>
          <Reveal>
            <h2 className="text-6xl font-semibold tracking-tight sm:text-7xl">Let’s talk<span className="text-lime-text">.</span></h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper-dim">
              Whether it’s a full-time role or a freelance project, my inbox is open.
            </p>
          </Reveal>
          <Reveal delay={180} className="mt-8 flex items-center gap-2">
            <a href={`mailto:${email}`} className="group inline-flex items-center gap-1.5 text-sm font-semibold">
              {email}
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <button onClick={copy} className="grid h-7 w-7 place-items-center rounded-md text-paper-dim transition hover:bg-chip hover:text-paper" aria-label="Copy email address">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <span className={`text-[10px] text-paper-dim transition ${copied ? "opacity-100" : "opacity-0"}`}>Copied</span>
          </Reveal>
          <Reveal delay={240} className="mt-6 flex flex-wrap gap-4">
            {data.social.map((s) => {
              const Icon = ICONS[s.name]
              return (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-paper-dim transition hover:text-paper">
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {s.name}
                </a>
              )
            })}
          </Reveal>
        </div>

        <Reveal delay={150}>
          <form onSubmit={draft} className="space-y-8">
            <div className="grid gap-8 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-[10px] font-medium">Your name</span>
                <input name="name" required autoComplete="name" placeholder="What should I call you?" className={field} />
              </label>
              <label className="block">
                <span className="mb-2 block text-[10px] font-medium">Email address</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} />
              </label>
            </div>
            <label className="block">
              <span className="mb-2 block text-[10px] font-medium">What do you have in mind?</span>
              <textarea name="message" required rows={4} placeholder="A little about your opportunity or project…" className={`${field} resize-none`} />
            </label>
            <button type="submit" className="group inline-flex items-center gap-2 rounded-md bg-lime px-4 py-2.5 text-xs font-medium text-on-lime transition active:scale-95">
              Create email draft
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:rotate-45" />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
