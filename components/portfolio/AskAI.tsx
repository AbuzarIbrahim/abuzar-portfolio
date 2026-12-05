"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowUp, MessageCircle, X } from "lucide-react"
import { isTutorialRequest, PORTFOLIO_REDIRECT } from "@/lib/portfolio-chat"
import type { Projects, WorkExperience } from "@/types/data"

type Info = {
  name: { first: string; last: string }
  status: { available: boolean; text: string; location: string }
  current: { role: string; company: string; period: string; location?: string }
  technicalSkills?: Record<string, string[]>
  education?: { institution: string; degree: string; period: string }[]
  contact: { email: string }
  resume?: { url: string }
}

type Msg = { role: "user" | "ai"; text: string }

const SUGGESTIONS = ["I have a project in mind", "Can you build a mobile app?", "Show me recent work"]
const PROJECT_QUESTION = "What should the first version do?"
const CONTACT_HANDOFF = "Let's discuss the scope."
const opening = (name: string) => `${name} is a software engineer. What would you like to build?`
const projectLink = (project: Projects["projects"][number]) => project.liveUrl ? `\n${project.liveUrl}` : ""

const RELATED_WORK: [RegExp, string, string][] = [
  [/\b(?:voice|calling|phone agent)\b/, "AI Voice Calling Agent", "voice calls and automation"],
  [/\b(?:whatsapp|n8n)\b/, "WhatsApp & n8n Automation", "messaging and automated workflows"],
  [/\b(?:recruiting|recruitment|screening|recruiters|interviews?)\b/, "TAM AI", "candidate matching and interview scheduling"],
  [/\b(?:bookings?|appointments?|scheduling|reminders?|case management)\b/, "eAdvocate Diary", "scheduling and reminders"],
  [/\b(?:payments?|payouts?|checkout|razorpay|e-?commerce)\b/, "Suvidha EMI", "payments and payouts"],
  [/\b(?:chat|matchmaking|websockets)\b/, "Mehram Match", "real-time messaging"],
  [/\b(?:saas|multi-tenant|agencies|seo|google business)\b/, "Rank Pilot AI", "multi-tenant software and AI features"],
  [/\b(?:ocr|document extraction)\b/, "Data Extraction", "extracting data from documents"],
]

function makeBrain(info: Info, projects: Projects, work: WorkExperience) {
  const first = info.name.first
  const projectNames = projects.projects.map((project) => project.title)
  const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w))
  const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`)

  return (raw: string, awaitingScope: boolean, previousTopic?: string): string => {
    const q = raw.toLowerCase()

    if (isTutorialRequest(raw, projectNames)) return PORTFOLIO_REDIRECT

    if (/^(?:hi|hey|hello|good (?:morning|afternoon|evening))[!?.\s]*$/.test(q)) return opening(first)

    const wantsExamples = /\b(?:examples?|links?|recent work|(?:show|see)\b.*\b(?:work|projects?|built))\b/.test(q)
    const relevant = RELATED_WORK.find(([pattern]) => pattern.test(q))
      ?? (wantsExamples ? RELATED_WORK.find(([pattern]) => pattern.test(previousTopic?.toLowerCase() ?? "")) : undefined)
    const related = relevant && projects.projects.find((p) => p.title === relevant[1])
    const example = related && relevant ? `${related.title} shows ${relevant[2]}.${projectLink(related)}` : ""
    const proj = projects.projects.find((p) => q.includes(p.title.toLowerCase()))
      ?? (wantsExamples ? projects.projects.find((p) => previousTopic?.toLowerCase().includes(p.title.toLowerCase())) : undefined)
    if (proj) {
      return `${proj.title}\n${proj.description.split(/(?<=\.)\s/, 1)[0]}${projectLink(proj)}`
    }

    if (wantsExamples) {
      return example || projects.projects.filter((p) => p.liveUrl).slice(0, 2).map((p) => `${p.title}${projectLink(p)}`).join("\n\n")
    }

    if (awaitingScope) {
      return `${CONTACT_HANDOFF} Send your brief to ${info.contact.email} and ${first} can follow up.${example ? `\n\n${example}` : ""}`
    }

    if (/\b(?:i (?:want|need|would like) (?:to )?(?:build|develop|make|create|an?|a new)|build (?:me|us|my|an?|the)|can (?:you|u|he) (?:build|develop|make|create|help)|project in mind|freelance|quote|app for|platform for)\b/.test(q)) {
      return `We can help build that. ${PROJECT_QUESTION}${example ? `\n\n${example}` : ""}`
    }

    if (has(q, "mobile", "app development", "android", "ios", "react native", "expo", "play store", "app store")) {
      return `Yes, ${first} has started building mobile apps with React Native (Expo), on top of the same NestJS backends, auth and payments he already ships. Mobile app projects are welcome, including freelance ones.`
    }

    if (has(q, "available", "hire", "hiring", "contact", "email", "reach")) {
      return `${info.status.available ? `Yes, ${first} is open to work, full-time roles and freelance projects.` : `${first} isn't actively looking right now, but you can still say hi.`} Email: ${info.contact.email}. Or use the "Let's talk" form below to draft a message.`
    }

    if (has(q, "resume", "cv")) return `You can grab the resume here: ${info.resume?.url ?? "(not linked)"}.`

    if (has(q, "education", "school", "college", "degree", "study", "b.tech", "university")) {
      const education = info.education ?? []
      return education.length
        ? education.map((entry) => `${entry.degree} at ${entry.institution} (${entry.period}).`).join("\n")
        : "Education details aren't listed here."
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
          const project = hits.find((p) => p.liveUrl) ?? hits[0]
          return `${first} used ${tag} on ${project.title}.${projectLink(project)}`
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
      return `${first} builds web and mobile apps, backends, and AI automations. What would you like to build?`
    }

    if (has(q, "who", "about", "yourself", first.toLowerCase())) {
      return opening(first)
    }

    return PORTFOLIO_REDIRECT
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
  const publicLinks = new Map(projects.projects.flatMap((project) =>
    project.liveUrl?.startsWith("https://") ? [[project.liveUrl.replace(/\/$/, ""), project.liveUrl] as const] : [],
  ))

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
    const scopeReply = msgs.findLast((message) =>
      message.role === "ai" && (message.text.includes(PROJECT_QUESTION) || message.text.startsWith(CONTACT_HANDOFF)),
    )
    const awaitingScope = scopeReply?.text.includes(PROJECT_QUESTION) ?? false
    const previousTopic = msgs.at(-2)?.text
    fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { text?: string }) => d.text || Promise.reject())
      .catch(() => brain.current(t, awaitingScope, previousTopic))
      .then((answer: string) => setMsgs((m) => [...m, { role: "ai", text: answer }]))
      .finally(() => setTyping(false))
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
          </div>
          <button onClick={() => setOpen(false)} className="grid h-7 w-7 place-items-center rounded-md text-white/60 hover:bg-white/5 hover:text-white" aria-label="Close assistant">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[12px] leading-relaxed">
          {msgs.length === 0 ? (
            <div className="flex h-full flex-col justify-center">
              <div className="text-2xl font-medium leading-tight tracking-tight">
                {opening(info.name.first)}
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
                  <div className="whitespace-pre-line break-words text-white/85">
                    {m.text.split(/(https?:\/\/[^\s<>()[\]]+)/g).map((part, index) => {
                      if (index % 2 === 0) return part
                      const url = part.replace(/[.,!?;:]+$/, "")
                      const href = publicLinks.get(url.replace(/\/$/, ""))
                      return href ? (
                        <span key={index}>
                          <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">{url}</a>
                          {part.slice(url.length)}
                        </span>
                      ) : part
                    })}
                  </div>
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
              placeholder="Tell me about your project…"
              className="flex-1 bg-transparent py-1 text-xs text-white outline-none placeholder:text-white/35"
            />
            <button type="submit" disabled={!input.trim() || typing} className="grid h-6 w-6 place-items-center rounded-full bg-lime text-on-lime transition disabled:opacity-30" aria-label="Send">
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
