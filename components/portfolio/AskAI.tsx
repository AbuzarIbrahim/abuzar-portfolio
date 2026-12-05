"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from "react"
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
const opening = (name: string) => `Hey, this side ${name}'s AI assistant. What would you like to build?`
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

const BALL_SIZE = 56
const BALL_MARGIN = 18

function clampBall(x: number, y: number) {
  const maxX = Math.max(BALL_MARGIN, window.innerWidth - BALL_SIZE - BALL_MARGIN)
  const maxY = Math.max(BALL_MARGIN, window.innerHeight - BALL_SIZE - BALL_MARGIN)
  return {
    x: Math.min(maxX, Math.max(BALL_MARGIN, x)),
    y: Math.min(maxY, Math.max(BALL_MARGIN, y)),
  }
}

export default function AskAI({ info, projects, work }: { info: Info; projects: Projects; work: WorkExperience }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState("")
  const brain = useRef(makeBrain(info, projects, work))
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const posRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef(0)
  const suppressClickRef = useRef(false)
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0,
    vy: 0,
    moved: false,
  })
  const publicLinks = new Map(projects.projects.flatMap((project) =>
    project.liveUrl?.startsWith("https://") ? [[project.liveUrl.replace(/\/$/, ""), project.liveUrl] as const] : [],
  ))

  const applyBallPos = useCallback((x: number, y: number) => {
    const clamped = clampBall(x, y)
    posRef.current = clamped
    if (btnRef.current) {
      btnRef.current.style.transform = `translate3d(${clamped.x}px, ${clamped.y}px, 0)`
    }
    return clamped
  }, [])

  useEffect(() => {
    const start = clampBall(window.innerWidth - BALL_SIZE - 24, window.innerHeight - BALL_SIZE - 24)
    posRef.current = start
    setMounted(true)
    const onResize = () => applyBallPos(posRef.current.x, posRef.current.y)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [applyBallPos])

  useEffect(() => {
    if (mounted) applyBallPos(posRef.current.x, posRef.current.y)
  }, [mounted, applyBallPos])

  const launchBall = (initialVx: number, initialVy: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const cap = 34
    let vx = Math.max(-cap, Math.min(cap, initialVx))
    let vy = Math.max(-cap, Math.min(cap, initialVy))
    let prev = performance.now()

    const step = (now: number) => {
      const dt = Math.min(2.5, Math.max(0.25, (now - prev) / 16.667))
      prev = now
      let nx = posRef.current.x + vx * dt
      let ny = posRef.current.y + vy * dt
      const maxX = Math.max(BALL_MARGIN, window.innerWidth - BALL_SIZE - BALL_MARGIN)
      const maxY = Math.max(BALL_MARGIN, window.innerHeight - BALL_SIZE - BALL_MARGIN)

      if (nx < BALL_MARGIN) {
        nx = BALL_MARGIN
        vx = Math.abs(vx) * 0.72
      } else if (nx > maxX) {
        nx = maxX
        vx = -Math.abs(vx) * 0.72
      }
      if (ny < BALL_MARGIN) {
        ny = BALL_MARGIN
        vy = Math.abs(vy) * 0.72
      } else if (ny > maxY) {
        ny = maxY
        vy = -Math.abs(vy) * 0.72
      }

      const friction = Math.pow(0.955, dt)
      vx *= friction
      vy *= friction
      applyBallPos(nx, ny)

      if (Math.hypot(vx, vy) > 0.15) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rafRef.current = 0
      }
    }
    rafRef.current = requestAnimationFrame(step)
  }

  const onBallPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const cur = mounted ? posRef.current : { x: rect.left, y: rect.top }
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - cur.x,
      offsetY: e.clientY - cur.y,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      moved: false,
    }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onBallPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) >= 6) {
      d.moved = true
    }
    const now = performance.now()
    const dt = Math.max(4, now - d.lastT)
    const instVx = ((e.clientX - d.lastX) / dt) * 16.667
    const instVy = ((e.clientY - d.lastY) / dt) * 16.667
    d.vx = d.vx * 0.45 + instVx * 0.55
    d.vy = d.vy * 0.45 + instVy * 0.55
    d.lastX = e.clientX
    d.lastY = e.clientY
    d.lastT = now
    applyBallPos(e.clientX - d.offsetX, e.clientY - d.offsetY)
  }

  const endBallDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    d.active = false
    setDragging(false)
    if (d.moved) {
      suppressClickRef.current = true
      const stale = performance.now() - d.lastT > 80
      if (!stale && Math.hypot(d.vx, d.vy) > 0.6) {
        launchBall(d.vx, d.vy)
      }
    }
  }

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
        ref={btnRef}
        type="button"
        onPointerDown={onBallPointerDown}
        onPointerMove={onBallPointerMove}
        onPointerUp={endBallDrag}
        onPointerCancel={endBallDrag}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false
            return
          }
          setOpen(true)
        }}
        className={`fixed z-[56] h-14 w-14 touch-none select-none rounded-full outline-none ${
          mounted ? "left-0 top-0" : "bottom-6 right-6"
        } ${dragging ? "cursor-grabbing" : "cursor-grab"} ${open ? "pointer-events-none" : ""}`}
        aria-label="Ask the AI assistant"
      >
        <span
          className={`block h-full w-full transition duration-300 ${
            open ? "scale-50 opacity-0" : dragging ? "scale-105 opacity-100" : "scale-100 opacity-100 hover:scale-105"
          }`}
        >
          <span
            className="eclipse-ball relative grid h-full w-full place-items-center rounded-full"
            style={{ animationPlayState: dragging ? "paused" : "running" }}
          >
            <span className="eclipse pointer-events-none absolute inset-0 rounded-full" aria-hidden>
              <span className="eclipse-corona" />
              <span className="eclipse-ring" />
              <span className="eclipse-disc" />
            </span>
            <span className="relative z-10 flex flex-col items-center justify-center leading-none text-[#f7efe6]">
              <MessageCircle className="h-4 w-4 stroke-[1.9]" />
              <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#ffd7a8]">AI</span>
            </span>
          </span>
        </span>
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
