"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowUp, MessageCircle, X } from "lucide-react"
import type { Projects, WorkExperience } from "@/types/data"

type Info = {
  name: { first: string; last: string }
  summary?: string
  status: { available: boolean; text: string; location: string }
  current: { role: string; company: string; period: string; location?: string }
  technicalSkills?: Record<string, string[]>
  education?: { institution: string; degree: string; period: string; cgpa?: string }[]
  contact: { email: string }
  resume?: { url: string }
  freelance?: { available: boolean; text: string }
}

type Msg = { role: "user" | "ai"; text: string }

const SUGGESTIONS = ["What does he build?", "Can I hire him for a freelance project?", "Does he build mobile apps?", "Tell me about Rank Pilot AI"]

function makeBrain(info: Info, projects: Projects, work: WorkExperience) {
  const first = info.name.first
  const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w))
  const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`)

  return (raw: string): string => {
    const q = raw.toLowerCase()

    const proj = projects.projects.find((p) => {
      const t = p.title.toLowerCase()
      const head = t.split(" ")[0]
      return q.includes(t) || (head.length > 3 && new RegExp(`\\b${head}\\b`).test(q))
    })
    if (proj) {
      return `${proj.title} (${proj.year}, ${proj.status}). ${proj.description}\n\nThe hard part: ${proj.challenge}\n\nWhat ${first} did: ${proj.solution}${proj.liveUrl ? `\n\nLive at ${proj.liveUrl}` : ""}`
    }

    if (has(q, "hi", "hello", "hey") && q.length < 12) {
      return `Hey! I'm ${first}'s portfolio assistant. Ask me about his projects, stack, experience or how to reach him.`
    }

    if (has(q, "freelance", "freelancing", "client", "end to end", "end-to-end", "my project", "build my", "budget", "quote")) {
      return `Yes. ${info.freelance?.text ?? `${first} takes freelance projects end to end.`} He handles the client side himself: requirements, timelines, updates and handover. Email ${info.contact.email} or use the "Let's talk" form with a short brief.`
    }

    if (has(q, "mobile", "app development", "android", "ios", "react native", "expo", "play store", "app store")) {
      return `Yes, ${first} has started building mobile apps with React Native (Expo), on top of the same NestJS backends, auth and payments he already ships. Mobile app projects are welcome, including freelance ones.`
    }

    if (has(q, "available", "hire", "hiring", "contact", "email", "reach")) {
      return `${info.status.available ? `Yes, ${first} is open to work, full-time roles and freelance projects.` : `${first} isn't actively looking right now, but you can still say hi.`} Email: ${info.contact.email}. Or use the "Let's talk" form below to draft a message.`
    }

    if (has(q, "resume", "cv")) return `You can grab the resume here: ${info.resume?.url ?? "(not linked)"}.`

    if (has(q, "education", "college", "degree", "study", "b.tech", "university")) {
      const e = info.education?.[0]
      return e ? `${e.degree} at ${e.institution} (${e.period})${e.cgpa ? `, CGPA ${e.cgpa}` : ""}.` : "Education details aren't listed here."
    }

    if (has(q, "where", "location", "based", "city")) {
      return `${first} is based in ${info.status.location} and works with ${info.current.company} (${info.current.location ?? "remote"}).`
    }

    if (has(q, "experience", "job", "work at", "company", "current", "role", "intern")) {
      const past = work.experiences.slice(1).map((x) => `${x.role} at ${x.company} (${x.year})`)
      return `Currently ${info.current.role} at ${info.current.company} (${info.current.period}). He designs backend architectures, REST APIs and schemas in NestJS/TypeScript, builds real-time, LLM, voice-AI and n8n features, and owns deployments.${past.length ? ` Before that: ${list(past)}.` : ""}`
    }

    const domains: [string[], string][] = [
      [["n8n", "automation", "workflow"], "n8n"],
      [["voice", "call", "twilio", "deepgram", "vapi", "retell"], "Twilio"],
      [["wordpress", "wp", "cms"], "WordPress"],
      [["postgres", "sql", "database", "db"], "PostgreSQL"],
      [["ai", "llm", "gpt", "openai", "gemini"], "AI"],
      [["docker", "devops", "deploy", "ci", "jenkins"], "Docker"],
      [["payment", "razorpay", "cashfree"], "Razorpay"],
      [["real-time", "realtime", "websocket", "socket", "redis", "chat"], "WebSockets"],
    ]
    for (const [keys, tag] of domains) {
      if (keys.some((k) => new RegExp(`\\b${k}\\b`).test(q))) {
        if (tag === "WordPress") {
          return `Yes, alongside backend work ${first} builds and ships WordPress sites and landing pages for clients. It's one of the stops on the Stack Run above.`
        }
        const hits = projects.projects.filter((p) =>
          tag === "AI"
            ? p.tech.some((t) => /ai|openai|gemini|gpt/i.test(t)) || /\bAI\b|LLM/.test(p.description)
            : p.tech.some((t) => t.toLowerCase().includes(tag.toLowerCase())) || p.description.toLowerCase().includes(tag.toLowerCase()),
        )
        if (hits.length) {
          return `Yes. ${tag === "AI" ? "AI" : tag} shows up in ${list(hits.map((h) => h.title))}. For example, ${hits[0].title}: ${hits[0].description}`
        }
      }
    }

    if (has(q, "skill", "stack", "tech", "tools", "language", "know")) {
      const s = info.technicalSkills ?? {}
      return Object.entries(s)
        .slice(0, 6)
        .map(([k, v]) => `${k}: ${v.slice(0, 6).join(", ")}`)
        .join("\n")
    }

    if (has(q, "project", "build", "built", "made", "portfolio", "what does", "what do")) {
      return `${first} builds production backends and AI automation. Highlights: ${list(projects.projects.slice(0, 5).map((p) => p.title))}. Ask about any of them by name.`
    }

    if (has(q, "who", "about", "yourself", first.toLowerCase())) {
      return info.summary ?? `${first} is a backend-focused full-stack engineer.`
    }

    return `I only know what's on this portfolio, so I couldn't find that. Try asking about a project (e.g. "Suvidha EMI"), his stack, experience, or availability.`
  }
}

export default function AskAI({ info, projects, work }: { info: Info; projects: Projects; work: WorkExperience }) {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState("")
  const brain = useRef(makeBrain(info, projects, work))
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [msgs, typing])

  const ask = (text: string) => {
    const t = text.trim()
    if (!t || typing) return
    setInput("")
    setMsgs((m) => [...m, { role: "user", text: t }])
    setTyping(true)
    const history = [...msgs, { role: "user" as const, text: t }]
    const started = Date.now()
    fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { text?: string }) => d.text || Promise.reject())
      .catch(() => brain.current(t)) // no key / offline: answer locally
      .then((answer: string) => setTimeout(() => type(answer), Math.max(0, 550 - (Date.now() - started))))
  }

  const type = (answer: string) => {
    setTyping(false)
    setMsgs((m) => [...m, { role: "ai", text: "" }])
    let i = 0
    const step = Math.max(2, Math.round(answer.length / 70))
    const id = setInterval(() => {
      i += step
      setMsgs((m) => {
        const c = [...m]
        c[c.length - 1] = { role: "ai", text: answer.slice(0, i) }
        return c
      })
      if (i >= answer.length) clearInterval(id)
    }, 18)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-[55] bg-black/45 transition duration-500 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />

      <button
        onClick={() => setOpen(true)}
        className={`fixed bottom-4 right-4 z-[56] inline-flex items-center gap-1.5 rounded-lg bg-lime px-3 py-2 text-[11px] font-medium text-on-lime shadow-[0_8px_30px_-6px_rgba(224,25,43,0.55)] transition duration-300 hover:-translate-y-0.5 ${
          open ? "pointer-events-none translate-y-3 opacity-0" : ""
        }`}
        aria-label="Ask the AI assistant"
      >
        <MessageCircle className="h-3.5 w-3.5" /> Ask AI
      </button>

      <div
        role="dialog"
        aria-label={`${info.name.first}'s AI assistant`}
        className={`fixed bottom-4 right-4 z-[57] flex h-[min(520px,80vh)] w-[min(360px,calc(100vw-2rem))] origin-bottom-right flex-col rounded-2xl border border-white/10 bg-[#161616] text-[#f1f0ec] shadow-2xl transition duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          open ? "scale-100 opacity-100" : "pointer-events-none translate-y-4 scale-90 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-xs font-bold text-on-lime">{info.name.first[0]}</span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold">{info.name.first}’s AI Assistant</div>
            <div className="text-[10px] text-white/45">Projects, skills &amp; experience</div>
          </div>
          <button onClick={() => setOpen(false)} className="grid h-7 w-7 place-items-center rounded-md text-white/60 hover:bg-white/5 hover:text-white" aria-label="Close assistant">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[12px] leading-relaxed">
          {msgs.length === 0 ? (
            <div className="flex h-full flex-col justify-center">
              <div className="text-2xl font-medium leading-tight tracking-tight">
                Get to know
                <br />
                {info.name.first}’s work.
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-white/65 transition hover:border-white/40 hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto w-fit max-w-[80%] rounded-xl rounded-br-sm bg-[#f1f0ec] px-3 py-2 text-[#141414]">
                  {m.text}
                </div>
              ) : (
                <div key={i}>
                  <div className="mb-1 text-[9px] uppercase tracking-wider text-white/35">{info.name.first}’s assistant</div>
                  <div className="whitespace-pre-line text-white/85">{m.text}</div>
                </div>
              ),
            )
          )}
          {typing && (
            <div className="flex gap-1 py-1" aria-label="Assistant is typing">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/50" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 focus-within:border-white/30">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${info.name.first}…`}
              className="flex-1 bg-transparent py-1 text-xs text-white outline-none placeholder:text-white/35"
            />
            <button type="submit" disabled={!input.trim() || typing} className="grid h-6 w-6 place-items-center rounded-full bg-lime text-on-lime transition disabled:opacity-30" aria-label="Send">
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 text-center text-[9px] text-white/30">Answers come from this portfolio’s data. Confirm details with {info.name.first}.</div>
        </form>
      </div>
    </>
  )
}
