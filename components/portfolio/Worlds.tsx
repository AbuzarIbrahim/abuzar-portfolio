"use client"

import type { CSSProperties, ReactNode } from "react"

const v = (o: Record<string, string | number>) => o as CSSProperties

/* ---------------- individual screens ---------------- */

function ApiScreen() {
  const lines: [string, string, string][] = [
    ["POST", "/v1/auth/otp/verify", "200 · 41ms · jwt issued"],
    ["GET", "/v1/tenants/:id/locations", "200 · 18ms · tenant-scoped"],
    ["POST", "/v1/payments/razorpay/webhook", "201 · 63ms · idempotent ✓"],
    ["PATCH", "/v1/cases/:id/hearing", "200 · 22ms · IST ✓"],
    ["GET", "/v1/devices/:imei/status", "200 · 15ms · cached"],
    ["POST", "/v1/payouts/settle", "202 · 88ms · locked ✓"],
  ]
  return (
    <div className="grid h-full grid-cols-[1.5fr_1fr] gap-4 p-4 font-mono text-[11px] leading-relaxed sm:text-xs">
      <div className="space-y-1.5 overflow-hidden">
        <div className="text-white/40">$ nest start --watch</div>
        <div className="text-white/70">[Nest] Application successfully started</div>
        {lines.map(([m, p, r], i) => (
          <div key={p} className="log-line anim flex flex-wrap gap-x-2" style={v({ "--i": i })}>
            <span className="w-11 shrink-0 font-bold text-white">{m}</span>
            <span className="text-white/75">{p}</span>
            <span className="text-white/40">→ {r}</span>
          </div>
        ))}
      </div>
      <div className="hidden rounded-lg border border-white/10 bg-white/[0.03] p-3 text-white/70 sm:block">
        <div className="mb-2 text-white/40">response.json</div>
        <pre className="whitespace-pre-wrap">{`{
  "status": "ok",
  "role": "SUPER_ADMIN",
  "tenant": "agency_204",
  "rbac": ["read","write"],
  "latency": "41ms"
}`}</pre>
        <span className="caret anim">▍</span>
      </div>
    </div>
  )
}

function PostgresScreen() {
  const rows = [
    ["204", "agency_204", "active", "₹12,400"],
    ["205", "retailer_88", "active", "₹4,950"],
    ["206", "advocate_11", "trial", "₹0"],
    ["207", "clinic_7", "active", "₹8,100"],
    ["208", "store_312", "overdue", "₹2,200"],
  ]
  return (
    <div className="flex h-full flex-col gap-3 p-4 font-mono text-[11px] sm:text-xs">
      <div className="text-white/80">
        <span className="text-white/40">postgres=# </span>
        <span className="type-line anim">
          SELECT id, tenant, status, balance FROM accounts WHERE tenant_id = $1 FOR UPDATE;
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-white/10">
        <div className="grid grid-cols-4 bg-white/[0.06] px-3 py-1.5 text-white/50">
          <span>id</span>
          <span>tenant</span>
          <span>status</span>
          <span className="text-right">balance</span>
        </div>
        {rows.map((r, i) => (
          <div key={r[0]} className="sql-row anim grid grid-cols-4 border-t border-white/5 px-3 py-1.5 text-white/80" style={v({ "--i": i })}>
            {r.map((c, j) => (
              <span key={j} className={j === 3 ? "text-right" : ""}>
                {c}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-auto flex flex-wrap gap-2 text-[10px] text-white/60">
        <span className="rounded border border-white/15 px-2 py-0.5">BEGIN</span>
        <span className="rounded border border-white/15 px-2 py-0.5">row lock ✓</span>
        <span className="rounded border border-white/15 px-2 py-0.5">unique(application) ✓</span>
        <span className="rounded bg-[#e0192b] px-2 py-0.5 text-white">COMMIT</span>
      </div>
    </div>
  )
}

function RealtimeScreen() {
  const path1 = "M 60 60 C 140 60, 160 120, 240 120"
  const path2 = "M 240 120 C 320 120, 340 60, 420 60"
  const path3 = "M 240 120 C 320 120, 340 180, 420 180"
  return (
    <div className="relative h-full p-4 font-mono text-[11px] text-white/80 sm:text-xs">
      <svg viewBox="0 0 480 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        {[path1, path2, path3].map((d) => (
          <path key={d} d={d} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" fill="none" />
        ))}
        {[path1, path2, path3].map((d, i) =>
          [0, 0.6, 1.2].map((dl) => (
            <circle key={d + dl} r="3.5" fill="#fff">
              <animateMotion dur="1.8s" begin={`-${dl + i * 0.3}s`} repeatCount="indefinite" path={d} />
            </circle>
          )),
        )}
        {[
          [60, 60, "client · web"],
          [240, 120, "ws gateway"],
          [420, 60, "redis pub/sub"],
          [420, 180, "client · app"],
        ].map(([x, y, label]) => (
          <g key={label as string}>
            <circle cx={x as number} cy={y as number} r="16" fill="#101010" stroke="rgba(255,255,255,0.7)" />
            <circle cx={x as number} cy={y as number} r="4" fill="#e0192b" className="blink anim" />
            <text x={x as number} y={(y as number) + 32} fill="rgba(255,255,255,0.6)" fontSize="11" textAnchor="middle">
              {label as string}
            </text>
          </g>
        ))}
      </svg>
      <div className="absolute bottom-3 left-4 flex gap-2 text-[10px]">
        <span className="rounded border border-white/15 px-2 py-0.5">presence: online</span>
        <span className="rounded border border-white/15 px-2 py-0.5">e2e ciphertext only</span>
      </div>
    </div>
  )
}

function AiScreen() {
  return (
    <div className="flex h-full flex-col gap-3 p-4 text-[12px] sm:text-[13px]">
      <div className="ml-auto max-w-[75%] rounded-2xl rounded-br-sm bg-white px-3 py-2 text-black">
        Write a JD for a senior NestJS engineer and rank the top 3 resumes.
      </div>
      <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.04] px-3 py-2 text-white/85">
        <div className="mb-1 font-mono text-[10px] text-white/40">gemini-2.5-flash · schema-validated</div>
        <div className="stream-text anim">
          Drafted the JD. Parsed 48 resumes → embeddings → cosine match. Top fit: 0.92, 0.89, 0.87. Interview report queued.
        </div>
      </div>
      <div className="mt-auto grid grid-cols-3 gap-2 font-mono text-[10px] text-white/60">
        {[
          ["tokens", "1,284"],
          ["match", "0.92"],
          ["retries", "1 / 1 ✓"],
        ].map(([k, val]) => (
          <div key={k} className="rounded-lg border border-white/10 px-2 py-1.5">
            <div className="text-white/35">{k}</div>
            <div className="text-white">{val}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function VoiceScreen() {
  const bars = Array.from({ length: 34 })
  const steps = ["Twilio", "Deepgram STT", "Gemini", "TTS", "n8n tool"]
  return (
    <div className="flex h-full flex-col gap-4 p-4 font-mono text-[11px] text-white/80 sm:text-xs">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#e0192b] blink anim" />
        <span>LIVE CALL · +91 ••••• 4821 · 00:42</span>
      </div>
      <div className="flex h-16 items-center gap-[3px] sm:h-20">
        {bars.map((_, i) => (
          <span
            key={i}
            className="wave-bar anim h-full flex-1 rounded-full bg-[#e0192b]/90"
            style={v({ "--delay": `${(i % 7) * 0.09 + (i % 3) * 0.05}s`, "--dur": `${0.7 + (i % 5) * 0.12}s` })}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        {steps.map((s, i) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className="step anim rounded border border-white/15 px-2 py-0.5" style={v({ "--i": i })}>
              {s}
            </span>
            {i < steps.length - 1 && <span className="text-white/30">→</span>}
          </span>
        ))}
      </div>
      <div className="mt-auto space-y-1 text-white/60">
        <div>
          <span className="text-white/35">caller:</span> haan, kal 4 baje ka slot hai?
        </div>
        <div>
          <span className="text-white/35">agent:</span> <span className="stream-text anim inline-block">Ji, 4 PM confirmed. Booking it now.</span>
        </div>
      </div>
    </div>
  )
}

function N8nScreen() {
  const nodes = [
    { x: 8, y: 42, label: "Webhook", sub: "WhatsApp in" },
    { x: 30, y: 42, label: "AI Agent", sub: "Gemini" },
    { x: 54, y: 18, label: "IF", sub: "lead.hot" },
    { x: 78, y: 10, label: "Call Agent", sub: "Retell / Vapi" },
    { x: 78, y: 48, label: "CRM", sub: "upsert" },
    { x: 54, y: 70, label: "WhatsApp", sub: "OTP template" },
  ]
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [1, 5],
  ]
  return (
    <div className="relative h-full font-mono text-[10px] text-white/80 sm:text-[11px]">
      <div
        className="absolute inset-0 opacity-40"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)", backgroundSize: "16px 16px" }}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {edges.map(([a, b]) => {
          const A = nodes[a]
          const B = nodes[b]
          const ax = A.x + 9
          const ay = A.y + 7
          const bx = B.x
          const by = B.y + 7
          const mx = (ax + bx) / 2
          return (
            <path
              key={`${a}-${b}`}
              d={`M${ax} ${ay} C${mx} ${ay}, ${mx} ${by}, ${bx} ${by}`}
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
              fill="none"
              className="flow-edge anim"
            />
          )
        })}
      </svg>
      {nodes.map((n, i) => (
        <div
          key={n.label}
          className="node-pulse anim absolute rounded-lg border bg-[#141414] px-2 py-1.5"
          style={v({ left: `${n.x}%`, top: `${n.y}%`, width: "18%", "--i": i })}
        >
          <div className="truncate font-bold text-white">{n.label}</div>
          <div className="truncate text-white/40">{n.sub}</div>
        </div>
      ))}
      <div className="absolute bottom-3 right-3 rounded bg-[#e0192b] px-2 py-0.5 text-white">Execution succeeded ✓</div>
    </div>
  )
}

function WordpressScreen() {
  return (
    <div className="grid h-full grid-cols-[1fr_92px] text-[11px] sm:grid-cols-[1fr_120px] sm:text-xs">
      <div className="relative space-y-2 overflow-hidden p-4">
        <div className="wp-block anim rounded border border-white/15 px-3 py-2 text-base font-semibold text-white" style={v({ "--i": 0 })}>
          Grand Opening — 40% off
        </div>
        <div className="wp-block anim flex h-16 items-center justify-center rounded border border-dashed border-white/20 bg-white/[0.04] text-white/40" style={v({ "--i": 1 })}>
          ▦ hero-image.webp
        </div>
        <div className="wp-block anim space-y-1 rounded border border-white/10 px-3 py-2" style={v({ "--i": 2 })}>
          <div className="h-1.5 w-11/12 rounded bg-white/30" />
          <div className="h-1.5 w-9/12 rounded bg-white/20" />
          <div className="h-1.5 w-10/12 rounded bg-white/20" />
        </div>
        <div className="wp-block anim inline-block rounded bg-white px-3 py-1 text-black" style={v({ "--i": 3 })}>
          Book now →
        </div>
        <div className="toast anim absolute bottom-3 left-4 rounded-md border border-white/15 bg-[#1b1b1b] px-3 py-1.5 text-white/85">
          ✓ Site published · cache purged
        </div>
      </div>
      <div className="space-y-2 border-l border-white/10 p-3 text-white/55">
        <div className="text-white/35">Block</div>
        <div className="h-5 rounded bg-white/[0.06]" />
        <div className="h-5 rounded bg-white/[0.06]" />
        <div className="text-white/35">SEO</div>
        <div className="h-5 rounded bg-white/[0.06]" />
        <button className="press anim mt-3 w-full rounded bg-[#e0192b] py-1.5 font-semibold text-white" tabIndex={-1}>
          Publish
        </button>
      </div>
    </div>
  )
}

function DevopsScreen() {
  const steps = ["checkout", "test · 93 ✓", "docker build", "push", "deploy", "pm2 online"]
  return (
    <div className="grid h-full grid-cols-[1.2fr_1fr] gap-4 p-4 font-mono text-[10px] text-white/80 sm:text-[11px]">
      <div className="space-y-1.5">
        <div className="text-white/40">jenkins · pipeline #128</div>
        {steps.map((s, i) => (
          <div key={s} className="step anim flex items-center justify-between rounded border border-white/10 px-2 py-1" style={v({ "--i": i })}>
            <span>{s}</span>
            <span>✓</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col-reverse items-stretch gap-1.5">
        {["nginx", "api · nest", "worker · bull", "minio", "postgres"].map((c, i) => (
          <div
            key={c}
            className="container-box anim flex items-center gap-2 rounded border border-white/20 bg-white/[0.05] px-2 py-1.5"
            style={v({ "--i": i })}
          >
            <span className="h-2 w-2 rounded-sm bg-white" />
            {c}
          </div>
        ))}
        <div className="mb-auto text-white/40">docker compose · portainer</div>
      </div>
    </div>
  )
}

function ShipScreen() {
  return (
    <div className="flex h-full flex-col justify-between p-4 font-mono text-[11px] text-white/80 sm:text-xs">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="blink anim h-2 w-2 rounded-full bg-[#e0192b]" /> All systems operational
        </span>
        <span className="text-white/40">90 days</span>
      </div>
      <div className="flex h-16 items-end gap-[3px]">
        {Array.from({ length: 46 }).map((_, i) => (
          <span key={i} className="uptime-bar anim flex-1 rounded-sm bg-white/80" style={v({ "--i": i, height: `${70 + ((i * 37) % 30)}%` })} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-[10px]">
        {[
          ["projects live", "5+"],
          ["endpoints", "140+"],
          ["uptime", "99.9%"],
        ].map(([k, val]) => (
          <div key={k} className="rounded-lg border border-white/10 px-2 py-1.5">
            <div className="text-white/35">{k}</div>
            <div className="text-base text-white">{val}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function FreelanceScreen() {
  const cols: [string, string[]][] = [
    ["Brief", ["Discovery call", "Requirements doc"]],
    ["Build", ["API + admin", "Payments", "Client demo"]],
    ["Launch", ["Deploy", "Handover + support"]],
  ]
  let n = 0
  return (
    <div className="flex h-full flex-col gap-3 p-4 font-mono text-[10px] text-white/80 sm:text-[11px]">
      <div className="flex items-center justify-between text-white/40">
        <span>client: acme · fixed scope</span>
        <span>end to end</span>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-2">
        {cols.map(([title, cards]) => (
          <div key={title} className="space-y-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-2">
            <div className="text-white/40">{title}</div>
            {cards.map((c) => (
              <div key={c} className="step anim rounded border border-white/10 px-2 py-1" style={v({ "--i": n++ })}>
                {c}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="toast anim self-start rounded-md border border-white/15 bg-[#1b1b1b] px-3 py-1.5 text-white/85">
        “Shipped on time. Hiring again.” <span className="text-[#e0192b]">★★★★★</span>
      </div>
    </div>
  )
}

function AppScreen() {
  return (
    <div className="flex h-full items-center justify-center gap-6 p-4 font-mono text-[10px] text-white/80 sm:text-[11px]">
      <div className="relative h-[92%] w-[34%] max-w-[150px] rounded-[22px] border-2 border-white/25 bg-[#0e0e0e] p-2">
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-white/20" />
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="font-bold text-white">Orders</span>
          <span className="h-4 w-4 rounded-full bg-[#e0192b]" />
        </div>
        <div className="space-y-1.5">
          {["#1042 · paid", "#1041 · packed", "#1040 · shipped", "#1039 · delivered"].map((o, i) => (
            <div key={o} className="wp-block anim rounded-md bg-white/[0.07] px-2 py-1.5" style={v({ "--i": i })}>
              {o}
            </div>
          ))}
        </div>
        <div className="press anim absolute inset-x-2 bottom-2 rounded-lg bg-[#e0192b] py-1.5 text-center font-semibold text-white">
          + New order
        </div>
      </div>
      <div className="hidden space-y-1.5 sm:block">
        <div className="text-white/40">expo · react native</div>
        {["npx expo start", "› iOS simulator ✓", "› Android ✓", "› same API, same auth"].map((l, i) => (
          <div key={l} className="log-line anim" style={v({ "--i": i })}>
            {l}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- world definitions ---------------- */

export type World = {
  key: string
  title: string
  window: string
  blurb: string
  tools: string[]
  h: number // platform height above the base ground (px, desktop)
  trick: "flip" | "tuck" | "dive" | "double"
  Screen: () => ReactNode
}

export const WORLDS: World[] = [
  {
    key: "api",
    title: "Backend APIs",
    window: "api.abuzar.dev — nest",
    blurb: "REST APIs, auth, RBAC and payments, owned from schema to production.",
    tools: ["NestJS", "TypeScript", "JWT · OTP", "RBAC", "Swagger"],
    h: 0,
    trick: "flip",
    Screen: ApiScreen,
  },
  {
    key: "pg",
    title: "PostgreSQL",
    window: "psql — accounts",
    blurb: "Multi-tenant schemas, row locks, constraints and migrations.",
    tools: ["PostgreSQL", "TypeORM", "MongoDB", "Redis"],
    h: 70,
    trick: "tuck",
    Screen: PostgresScreen,
  },
  {
    key: "rt",
    title: "Real-time",
    window: "ws://gateway",
    blurb: "WebSockets, SSE and Redis presence, with end-to-end encrypted chat.",
    tools: ["WebSockets", "SSE", "RxJS", "Redis"],
    h: 20,
    trick: "double",
    Screen: RealtimeScreen,
  },
  {
    key: "ai",
    title: "AI & LLMs",
    window: "ai.playground",
    blurb: "LLM features with schema-checked output, embeddings and token metering.",
    tools: ["OpenAI", "Gemini", "Vercel AI SDK", "Embeddings"],
    h: 100,
    trick: "dive",
    Screen: AiScreen,
  },
  {
    key: "voice",
    title: "Voice AI",
    window: "call-agent · live",
    blurb: "Voice agents that hold real phone calls and act during them.",
    tools: ["Twilio", "Deepgram", "Retell AI", "Vapi"],
    h: 40,
    trick: "flip",
    Screen: VoiceScreen,
  },
  {
    key: "n8n",
    title: "n8n Automations",
    window: "n8n — lead-router",
    blurb: "Workflows that connect AI agents, WhatsApp and business systems.",
    tools: ["n8n", "Webhooks", "WhatsApp API", "AI Agents"],
    h: 110,
    trick: "tuck",
    Screen: N8nScreen,
  },
  {
    key: "wp",
    title: "WordPress",
    window: "wp-admin — editor",
    blurb: "Client websites and landing pages, built and published quickly.",
    tools: ["WordPress", "Elementor", "SEO", "cPanel"],
    h: 30,
    trick: "double",
    Screen: WordpressScreen,
  },
  {
    key: "ops",
    title: "DevOps",
    window: "ci — jenkins",
    blurb: "Docker, CI/CD and server work, so features actually reach production.",
    tools: ["Docker", "Jenkins", "Portainer", "PM2", "Nginx"],
    h: 80,
    trick: "flip",
    Screen: DevopsScreen,
  },
  {
    key: "app",
    title: "Mobile Apps",
    window: "expo — simulator",
    blurb: "Now building mobile apps too: React Native on the same backends I already ship.",
    tools: ["React Native", "Expo", "iOS", "Android"],
    h: 60,
    trick: "double",
    Screen: AppScreen,
  },
  {
    key: "free",
    title: "Freelance",
    window: "client — project board",
    blurb: "I take client projects end to end: requirements, client handling, build, deploy, support.",
    tools: ["Client handling", "Scoping", "Delivery", "Support"],
    h: 20,
    trick: "tuck",
    Screen: FreelanceScreen,
  },
  {
    key: "ship",
    title: "Shipped.",
    window: "status — production",
    blurb: "From client requirements to a live product. Then on to the next one.",
    tools: ["AWS", "Cloudflare", "Vercel", "Grafana"],
    h: 0,
    trick: "flip",
    Screen: ShipScreen,
  },
]
