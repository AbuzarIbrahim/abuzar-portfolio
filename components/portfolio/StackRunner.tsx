"use client"

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { WORLDS } from "./Worlds"
import { Aura, Figure, Greatsword, blendPose, handOf, idlePose, runPose, swordGuardAt, tuckPose, type Pose } from "./Runner"
import { clamp, lerp, useFrame } from "./motion"

type Geo = {
  vw: number
  vh: number
  W: number // panel width
  G: number // gap between panels
  x0: number
  charX: number // character x on screen
  base: number // y of the base ground (from top of stage)
  s: number // height scale for platforms
  cs: number // character scale
  screenH: number
  mobile: boolean
}

function computeGeo(vw: number, vh: number): Geo {
  const mobile = vw < 768
  const W = mobile ? vw * 0.86 : Math.min(vw * 0.62, 980)
  const G = mobile ? Math.max(vw * 0.24, 96) : Math.max(vw * 0.16, 180)
  const charX = mobile ? vw * 0.2 : vw * 0.26
  return {
    vw,
    vh,
    W,
    G,
    x0: charX - (mobile ? 40 : 70),
    charX,
    base: vh * (mobile ? 0.8 : 0.84),
    s: mobile ? 0.55 : 1,
    cs: mobile ? 0.95 : 1.3,
    screenH: Math.min(vh * (mobile ? 0.36 : 0.44), mobile ? 280 : 380),
    mobile,
  }
}

const panelX = (g: Geo, i: number) => g.x0 + i * (g.W + g.G)
const startX = (g: Geo) => g.x0 + (g.mobile ? 40 : 70)
const endX = (g: Geo) => panelX(g, WORLDS.length - 1) + g.W * (g.mobile ? 0.3 : 0.42)

function divePose(): Pose {
  return {
    lean: 1.1,
    hipDY: -6,
    tilt: -0.5,
    legs: [
      { a: -0.25, b: 0.25 },
      { a: -0.45, b: 0.5 },
    ],
    arms: [
      { a: 2.9, b: 0.05 },
      { a: 2.75, b: 0.1 },
    ],
  }
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* ------------------------------------------------------------------ */

export default function StackRunner() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const farRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState<Geo | null>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const on = () => setGeo(computeGeo(window.innerWidth, window.innerHeight))
    on()
    window.addEventListener("resize", on)
    return () => window.removeEventListener("resize", on)
  }, [])

  const onActive = useCallback((i: number) => setActive(i), [])
  const world = WORLDS[active]

  return (
    <section
      id="stack-run"
      ref={sectionRef}
      aria-label="Stack Run: a scroll-driven tour of the domains I work in"
      className="relative"
      style={{ height: `${WORLDS.length * 80 + 60}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* far parallax layer */}
        <div ref={farRef} className="pointer-events-none absolute inset-y-0 left-0 flex items-center whitespace-nowrap will-change-transform" aria-hidden>
          <span
            className="font-display text-[22vh] font-black uppercase leading-none tracking-tight text-transparent"
            style={{ WebkitTextStroke: "1px var(--hair)" }}
          >
            Backend · Postgres · Real-time · AI · Voice · n8n · WordPress · DevOps · Ship it ·
          </span>
        </div>

        {/* HUD */}
        <div className="absolute inset-x-0 top-0 z-20 px-5 pt-24 sm:px-10 md:px-16">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">Stack Run.</h2>
              <p className="mt-2 max-w-xs text-xs text-paper-dim sm:text-sm">
                A freestyle run through everything I build with. Scroll to run, stop to farm aura.
              </p>
            </div>
            <div className="text-right font-mono text-[11px] uppercase tracking-widest text-paper-dim">
              <div>
                <span className="text-lime-text">{String(active + 1).padStart(2, "0")}</span> / {String(WORLDS.length).padStart(2, "0")}
              </div>
              <div key={world.key} className="mt-1 text-paper animate-in fade-in slide-in-from-bottom-2 duration-500">
                {world.title}
              </div>
            </div>
          </div>
          <div className="mt-5 h-px w-full bg-hair">
            <div ref={barRef} className="h-[2px] origin-left bg-lime shadow-[0_0_10px_#e0192b]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        {geo && (
          <>
            <div ref={trackRef} className="absolute inset-0 will-change-transform">
              {WORLDS.map((w, i) => (
                <WorldPanel key={w.key} i={i} geo={geo} active={i === active} />
              ))}
            </div>
            <RunnerSprite
              geo={geo}
              sectionRef={sectionRef}
              trackRef={trackRef}
              farRef={farRef}
              barRef={barRef}
              onActive={onActive}
            />
          </>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const WorldPanel = memo(function WorldPanel({ i, geo, active }: { i: number; geo: Geo; active: boolean }) {
  const w = WORLDS[i]
  const x = panelX(geo, i)
  const top = geo.base - w.h * geo.s
  const Screen = w.Screen
  return (
    <div className="world absolute" data-active={active} style={{ left: x, top: 0, width: geo.W, height: geo.vh }}>
      {/* screen */}
      <div
        className="absolute inset-x-0 overflow-hidden rounded-xl border bg-[var(--screen)] text-white shadow-2xl transition-[opacity,filter,transform,border-color] duration-700"
        style={{
          top: top - 14 - geo.screenH,
          height: geo.screenH,
          left: geo.mobile ? 0 : geo.W * 0.08,
          right: geo.mobile ? 0 : geo.W * 0.02,
          opacity: active ? 1 : 0.38,
          filter: active ? "none" : "grayscale(1) blur(1px)",
          transform: active ? "none" : "scale(0.97)",
          borderColor: active ? "rgba(224,25,43,0.55)" : "rgba(255,255,255,0.08)",
          boxShadow: active ? "0 0 0 1px rgba(224,25,43,0.15), 0 30px 80px -30px rgba(224,25,43,0.25)" : undefined,
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 font-mono text-[10px] text-white/50">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/60" />
            <span className="ml-2 truncate">{w.window}</span>
          </div>
          <div className="hidden gap-1.5 sm:flex">
            {w.tools.map((t) => (
              <span key={t} className="rounded border border-white/10 px-1.5 py-px">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative h-[calc(100%-33px)]">
          {Screen()}
          {active && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/[0.04] to-transparent scanline anim" />
          )}
        </div>
      </div>

      {/* platform */}
      <div className="absolute inset-x-0 bottom-0" style={{ top }}>
        <div className={`h-[3px] w-full transition-colors duration-500 ${active ? "bg-lime shadow-[0_0_14px_#e0192b]" : "bg-paper"}`} />
        <div
          className="h-full w-full border-x border-hair"
          style={{
            backgroundImage: "repeating-linear-gradient(135deg, var(--hair) 0 1px, transparent 1px 10px)",
          }}
        >
          <div className="flex items-start gap-3 px-3 pt-3 sm:gap-5 sm:px-5 sm:pt-4">
            <span className="font-mono text-[11px] text-paper-dim">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0">
              <div className="text-xl font-medium tracking-tight text-paper sm:text-3xl">{w.title}</div>
              <p className="mt-1 max-w-md text-[11px] leading-snug text-paper-dim sm:text-sm">{w.blurb}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

/* ------------------------------------------------------------------ */

type SpriteState = { pose: Pose; x: number; y: number; rot: number; dir: number; aura: number; speed: number; hand: number }

/** Calisthenics flex: a straight handstand with a slow straddle. Drawn upright, then rotated 180° onto the hands. */
function handstandPose(t: number): Pose {
  const sw = Math.sin(t / 700)
  return {
    lean: 0,
    hipDY: 0,
    tilt: 0.45,
    legs: [
      { a: 0.08 + 0.32 * Math.max(0, sw), b: 0.04 },
      { a: -0.08 - 0.32 * Math.max(0, sw), b: 0.04 },
    ],
    arms: [
      { a: Math.PI - 0.04, b: 0 },
      { a: Math.PI + 0.45, b: -0.2 },
    ],
  }
}
// hands reach ~110 units above the feet when the arms point straight up; rotating 180° about half of that lands them on the ground
const HAND_PIVOT = -55.2

function RunnerSprite({
  geo,
  sectionRef,
  trackRef,
  farRef,
  barRef,
  onActive,
}: {
  geo: Geo
  sectionRef: React.RefObject<HTMLElement>
  trackRef: React.RefObject<HTMLDivElement>
  farRef: React.RefObject<HTMLDivElement>
  barRef: React.RefObject<HTMLDivElement>
  onActive: (i: number) => void
}) {
  const st = useRef<{ cx: number; phase: number; speed: number; dir: number; idle: number; active: number; cam?: number; still: number; hand: number }>({
    still: 0,
    hand: 0,
    cx: -1,
    phase: 0,
    speed: 0,
    dir: 1,
    idle: 1,
    active: -1,
  })
  const [s, setS] = useState<SpriteState>(() => ({
    pose: idlePose(0),
    x: geo.charX,
    y: geo.base,
    rot: 0,
    dir: 1,
    aura: 1,
    speed: 0,
    hand: 0,
  }))

  const heights = useMemo(() => WORLDS.map((w) => w.h * geo.s), [geo])

  useFrame((f) => {
    const sec = sectionRef.current
    if (!sec) return
    const r = sec.getBoundingClientRect()
    if (r.bottom < -f.vh || r.top > f.vh * 2) return // off-screen: skip work
    const total = sec.offsetHeight - f.vh
    const p = clamp(-r.top / (total || 1))
    const target = lerp(startX(geo), endX(geo), p)
    const S = st.current
    if (S.cx < 0) S.cx = target
    const prev = S.cx
    S.cx = lerp(S.cx, target, Math.min(1, 0.14 * (f.dt / 16)))
    const dx = S.cx - prev
    const inst = Math.abs(dx) / f.dt
    S.speed = lerp(S.speed, inst, 0.12)
    if (Math.abs(dx) > 0.05) S.dir = dx > 0 ? 1 : -1
    S.phase += dx / (geo.mobile ? 13 : 17)

    // where is he?
    const cx = S.cx
    let y = 0
    let air = -1
    let from = 0
    for (let i = 0; i < WORLDS.length - 1; i++) {
      const a = panelX(geo, i) + geo.W - 12
      const J = geo.G + 24
      if (cx > a && cx < a + J) {
        const t = (cx - a) / J
        const h0 = heights[i]
        const h1 = heights[i + 1]
        const peak = (geo.mobile ? 70 : 125) + Math.abs(h1 - h0) * 0.35
        y = lerp(h0, h1, t) + peak * 4 * t * (1 - t)
        air = t
        from = i
        break
      }
    }
    let nearest = 0
    if (air < 0) {
      for (let i = 0; i < WORLDS.length; i++) {
        if (cx >= panelX(geo, i) - 12 && cx <= panelX(geo, i) + geo.W + 12) {
          y = heights[i]
          nearest = i
        }
      }
    } else {
      nearest = air < 0.5 ? from : from + 1
    }
    if (nearest !== S.active) {
      S.active = nearest
      onActive(nearest)
    }

    // pose
    const runAmt = clamp(S.speed / 0.22)
    S.idle = lerp(S.idle, air >= 0 ? 0 : 1 - runAmt, 0.08)
    let pose = blendPose(runPose(S.phase), idlePose(f.t), clamp(S.idle))
    let rot = 0
    if (air >= 0) {
      const trick = WORLDS[from].trick
      const k = clamp(Math.min(air, 1 - air) * 6)
      const airPose = trick === "dive" ? divePose() : tuckPose()
      pose = blendPose(pose, airPose, k)
      const e = easeInOut(air)
      if (trick === "flip") rot = 360 * e
      else if (trick === "double") rot = 720 * e
      else if (trick === "dive") rot = 55 * Math.sin(Math.PI * air)
    }

    // aura farming max: stand still long enough and he kicks up into a handstand hold
    if (air < 0 && S.idle > 0.92) S.still += f.dt
    else S.still = 0
    let hTarget = 0
    const c = S.still - 1800
    if (c > 0) {
      const k = c % 6200
      const e3 = (x: number) => 1 - Math.pow(1 - x, 3)
      hTarget = k < 750 ? e3(k / 750) : k < 4600 ? 1 : k < 5300 ? 1 - e3((k - 4600) / 700) : 0
    }
    S.hand = lerp(S.hand, hTarget, hTarget > S.hand ? 0.35 : 0.22)
    if (S.hand > 0.001) pose = blendPose(pose, handstandPose(f.t), clamp(S.hand * 1.3))

    // camera: frame the current screen; pan to the next one during the jump
    const center = (i: number) => panelX(geo, i) + geo.W / 2
    let cam: number
    if (air >= 0) cam = lerp(center(from), center(from + 1), easeInOut(air))
    else cam = center(nearest)
    S.cam = S.cam === undefined ? cam : lerp(S.cam, cam, Math.min(1, 0.12 * (f.dt / 16)))
    const tx = geo.vw / 2 - S.cam
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${tx}px,0,0)`
    if (farRef.current) farRef.current.style.transform = `translate3d(${tx * 0.25}px,0,0)`
    if (barRef.current) barRef.current.style.transform = `scaleX(${p})`

    setS({
      pose,
      x: cx + tx,
      y: geo.base - y,
      rot,
      dir: S.dir,
      aura: air >= 0 ? 0 : clamp((S.idle - 0.55) / 0.45),
      speed: runAmt,
      hand: S.hand,
    })
  })

  const size = 180 * geo.cs
  // Counter the handstand rotation so the sword stays pointed away from the floor.
  const swordAngle = -128 - s.hand * 180
  return (
    <div
      className="pointer-events-none absolute z-10"
      style={{ left: s.x - size / 2, top: s.y - size * (175 / 180), width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="-90 -175 180 180" width={size} height={size} overflow="visible">
        <g transform={`scale(${s.dir} 1)`}>
          {/* speed lines */}
          <g opacity={s.speed * 0.7} stroke="var(--runner-line)" strokeLinecap="round">
            <line x1={-26} y1={-70} x2={-70 - s.speed * 30} y2={-70} strokeWidth={1.5} />
            <line x1={-30} y1={-48} x2={-86 - s.speed * 30} y2={-48} strokeWidth={1.2} />
            <line x1={-24} y1={-26} x2={-60 - s.speed * 20} y2={-26} strokeWidth={1} />
          </g>
          {/* the aura swells while he holds the handstand */}
          <g transform={`scale(${(1 + 0.55 * s.hand).toFixed(3)} ${(1 + 0.75 * s.hand).toFixed(3)})`}>
            <Aura on={s.aura} />
          </g>
          <g transform={`rotate(${s.rot} 0 -52) rotate(${(s.hand * 180).toFixed(2)} 0 ${HAND_PIVOT})`}>
            <Greatsword at={swordGuardAt(handOf(s.pose, 1), swordAngle)} angle={swordAngle} />
            <Figure pose={s.pose} />
          </g>
        </g>
      </svg>
    </div>
  )
}
