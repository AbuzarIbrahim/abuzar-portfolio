"use client"

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { RotateCcw } from "lucide-react"
import { CRESCENT_SLASH, FRONT, Figure, FrontFigure, Greatsword, blendPose, idlePose, ikArm, mixFront, shoulderOf, swordGuardAt, type FPose, type Pose } from "./Runner"
import { clamp, useFrame, useReducedMotion } from "./motion"

/* deterministic random for the crowd layout */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const INK = "#121212"
const RED = "#E0192B"
const WHITE = "#ffffff"
const SW = 2.4
const CX = 800 // where he lands
const GROUND = 406
const HERO_SCALE = 2.5
const ROW_SCALE = [0.72, 0.86, 1.02]
const ROW_Y = [285, 335, 395]

// timeline (seconds after the footer comes into view)
const T_LAND = 0.62 // greatsword plunge hits the ground
const T_RISE = 1.75
const T_PULL = 2.3 // turns side-on and rips the sword out
const FLIP = 0.3
const T_WIND = 3.0 // winds the sword back
const T_FIRE = 4.0 // first cleave
const SLASH = 0.9 // one cleave every…
const SWING = 0.28 // …and the swing itself
const STORM_MAX = 8 // nobody resists longer than this
const SETTLE = 0.7
const WALK = 150 // units / s
const REACH = 28 // shoulder → grip while swinging
const TITLE = "GOD'S DECREE"
const HOLD = 2.4 // how long the written line stays before fading
const FADE = 1.0 // line fades out, then the name fades back in
const SUBTITLE = "Whatever He has written will be."

type Pt = [number, number]

type Person = {
  i: number
  x: number
  row: number
  hair: number
  shirt: number
  glasses: boolean
  beard: boolean
  phones: boolean
  smile: number
  flip: boolean
  dur: number
  delay: number
  tilt: number
  will: number // how hard they push back against the aura
  label?: string // what this one stands for while they attack
}

// the things every engineer has to fight through
const LABELS = [
  "SELF-DOUBT",
  "BURNOUT",
  "IMPOSTER SYNDROME",
  "DEADLINES",
  "REJECTION",
  "PROD IS DOWN",
  "OVERTHINKING",
  "COMPARISON",
  "LAYOFFS",
  "FEAR OF FAILURE",
  "STRESS",
  "“NOT GOOD ENOUGH”",
  "PROCRASTINATION",
  "LEGACY CODE",
  "SCOPE CREEP",
]

/* ---------------------------- crowd art ---------------------------- */

function Hair({ kind }: { kind: number }) {
  switch (kind) {
    case 0:
      return <path d="M-21 -6 C-23 -30 -8 -36 4 -34 C16 -33 24 -24 21 -6 L16 -15 L10 -10 L5 -18 L-2 -11 L-8 -19 L-13 -11 Z" fill={INK} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    case 1:
      return (
        <path d="M-22 -4 C-26 -32 -6 -38 4 -36 C20 -34 27 -22 23 -2 C25 14 26 30 22 40 L14 34 C17 14 16 -6 6 -16 C-2 -8 -12 -6 -16 -10 C-17 8 -16 26 -20 40 L-27 34 C-24 18 -24 8 -22 -4 Z" fill={INK} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      )
    case 2:
      return (
        <g fill={INK} stroke={INK} strokeWidth={SW}>
          <circle cx={2} cy={-38} r={9} />
          <path d="M-21 -2 C-24 -30 -4 -36 4 -34 C18 -32 25 -20 21 -2 C14 -16 -6 -20 -21 -2 Z" />
        </g>
      )
    case 3:
      return (
        <g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
          <path d="M-21 -10 C-21 -32 21 -32 21 -10 Z" fill={INK} />
          <path d="M14 -12 L36 -9 L20 -6 Z" fill={INK} />
        </g>
      )
    case 4:
      return (
        <g fill={WHITE} stroke={INK} strokeWidth={SW}>
          {[-18, -10, -2, 6, 14, -14, -4, 8, 18].map((cx, i) => (
            <circle key={i} cx={cx} cy={i < 5 ? -28 : -18} r={7} />
          ))}
        </g>
      )
    case 5:
      return <path d="M-27 34 C-32 -10 -22 -38 0 -38 C22 -38 32 -10 27 34 L18 34 C21 6 18 -10 15 -14 C8 -20 -8 -20 -15 -14 C-18 -10 -21 6 -18 34 Z" fill={WHITE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    case 6:
      return <path d="M-22 -2 C-26 -28 -8 -36 6 -34 C20 -32 26 -20 22 -4 C12 -20 -2 -24 -14 -18 C-16 -12 -19 -6 -22 -2 Z" fill={INK} stroke={INK} strokeWidth={SW} />
    default:
      return <path d="M-21 -6 C-20 -18 -14 -26 -6 -28" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
  }
}

function Shirt({ kind }: { kind: number }) {
  const body = "M-52 140 C-54 70 -46 52 -24 46 L-9 40 L9 40 L24 46 C46 52 54 70 52 140 Z"
  const dark = kind === 1 || kind === 4
  return (
    <g>
      <path d={body} fill={dark ? INK : WHITE} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {kind === 0 && <path d="M-9 40 L0 56 L9 40" fill="none" stroke={INK} strokeWidth={SW} />}
      {kind === 2 && (
        <g stroke={INK} strokeWidth={SW} fill="none">
          <path d="M-9 40 L-6 60 L0 50 L6 60 L9 40" />
          <line x1={0} y1={60} x2={0} y2={140} />
          <rect x={-34} y={78} width={14} height={12} rx={2} />
        </g>
      )}
      {kind === 3 && (
        <g stroke={INK} strokeWidth={1.8}>
          {[64, 78, 92, 106, 120].map((y) => (
            <line key={y} x1={-50} y1={y} x2={50} y2={y} />
          ))}
        </g>
      )}
      {kind === 4 && (
        <g stroke={WHITE} strokeWidth={1.8} fill="none">
          <path d="M-14 44 C-14 58 14 58 14 44" />
          <line x1={-6} y1={56} x2={-6} y2={74} />
          <line x1={6} y1={56} x2={6} y2={74} />
        </g>
      )}
      {kind === 5 && (
        <g fill={INK}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle key={i} cx={-36 + (i % 4) * 24} cy={70 + Math.floor(i / 4) * 30} r={2.4} />
          ))}
        </g>
      )}
    </g>
  )
}

const CrowdPerson = memo(function CrowdPerson({ p, reg }: { p: Person; reg: (i: number, el: SVGGElement | null) => void }) {
  const scale = ROW_SCALE[p.row]
  return (
    <g ref={(el) => reg(p.i, el)}>
      <g transform={`translate(${p.x} ${ROW_Y[p.row]}) scale(${p.flip ? -scale : scale} ${scale})`}>
        <g className="crowd-person" style={{ "--dur": `${p.dur}s`, "--delay": `${p.delay}s`, "--tilt": `${p.tilt}deg` } as CSSProperties}>
          <Shirt kind={p.shirt} />
          <rect x={-8} y={20} width={16} height={24} fill={WHITE} stroke={INK} strokeWidth={SW} />
          <g className="crowd-head" style={{ "--peek": `${p.flip ? -2 : 2}px`, "--pdur": `${6 + p.dur}s`, "--delay": `${p.delay}s` } as CSSProperties}>
            {p.hair === 1 && <Hair kind={1} />}
            <ellipse cx={0} cy={0} rx={20} ry={24} fill={WHITE} stroke={INK} strokeWidth={SW} />
            <path d="M-20 2 C-26 0 -26 12 -19 12" fill={WHITE} stroke={INK} strokeWidth={SW} />
            <path d="M20 2 C26 0 26 12 19 12" fill={WHITE} stroke={INK} strokeWidth={SW} />
            {p.hair !== 1 && <Hair kind={p.hair} />}
            <g style={{ transform: "translateX(var(--look, 0px))", transition: "transform .4s" }}>
              <circle cx={-7} cy={2} r={2.1} fill={INK} />
              <circle cx={7} cy={2} r={2.1} fill={INK} />
            </g>
            {p.glasses && (
              <g fill="none" stroke={INK} strokeWidth={1.8}>
                <circle cx={-7} cy={2} r={6} />
                <circle cx={7} cy={2} r={6} />
                <line x1={-1} y1={2} x2={1} y2={2} />
              </g>
            )}
            {p.beard ? (
              <path d="M-17 6 C-16 24 -6 30 0 30 C6 30 16 24 17 6 C12 14 6 16 0 13 C-6 16 -12 14 -17 6 Z" fill={INK} />
            ) : (
              <path d={p.smile > 0.5 ? "M-6 12 Q0 18 6 12" : "M-5 13 Q0 15 5 13"} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
            )}
            {p.phones && (
              <g stroke={INK} strokeWidth={SW}>
                <path d="M-22 -2 C-24 -36 24 -36 22 -2" fill="none" strokeWidth={4} />
                <rect x={-28} y={-6} width={9} height={16} rx={4} fill={INK} />
                <rect x={19} y={-6} width={9} height={16} rx={4} fill={INK} />
              </g>
            )}
          </g>
        </g>
      </g>
      {p.label && (
        <g className="crowd-label" transform={`translate(${p.x.toFixed(1)} ${(ROW_Y[p.row] - 62 * scale - (p.row === 1 ? 26 : 10)).toFixed(1)}) rotate(${(p.tilt * 2).toFixed(1)})`}>
          <rect x={-(p.label.length * 4.6 + 10)} y={-13} width={p.label.length * 9.2 + 20} height={24} rx={4} fill={RED} stroke={INK} strokeWidth={2} />
          <text y={4.5} textAnchor="middle" fontSize={13} fontWeight={800} letterSpacing={0.6} fill="#ffffff">
            {p.label}
          </text>
        </g>
      )}
    </g>
  )
})

function buildCrowd(): Person[] {
  const r = rng(42)
  const people: Person[] = []
  const rows: [number, number][] = [
    [0, 20],
    [1, 17],
    [2, 14],
  ]
  for (const [row, count] of rows) {
    const span = 1600 / count
    for (let i = 0; i < count; i++) {
      const x = span * i + span / 2 + (r() - 0.5) * span * 0.5 + (row === 1 ? span / 2 : 0)
      if (Math.abs(x - CX) < (row === 2 ? 95 : 60)) continue // leave room for him to land
      people.push({
        i: people.length,
        x,
        row,
        hair: Math.floor(r() * 8),
        shirt: Math.floor(r() * 6),
        glasses: r() < 0.3,
        beard: r() < 0.18,
        phones: r() < 0.14,
        smile: r(),
        flip: r() < 0.5,
        dur: 2.4 + r() * 2.4,
        delay: -r() * 4,
        tilt: (r() - 0.5) * 3,
        will: 0.8 + r() * 0.55 + row * 0.08,
      })
    }
  }
  // front row all carry a label, the row behind one in three
  let n = 0
  for (const row of [2, 1]) {
    people
      .filter((p) => p.row === row)
      .forEach((p, k) => {
        if (row === 2 || k % 3 === 1) p.label = LABELS[n++ % LABELS.length]
      })
  }
  return people
}

const PEOPLE = buildCrowd()

// ground cracks from the landing (fixed shape)
const CRACKS = (() => {
  const r = rng(7)
  const out: string[] = []
  for (let k = 0; k < 6; k++) {
    const side = k % 2 ? 1 : -1
    let x = CX + side * (10 + r() * 10)
    let y = GROUND + 2
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`
    for (let j = 0; j < 5; j++) {
      x += side * (16 + r() * 22)
      y += (r() - 0.45) * 8
      d += ` L${x.toFixed(1)} ${Math.min(419, y).toFixed(1)}`
    }
    out.push(d)
  }
  return out
})()

/* ------------------------------ physics ------------------------------ */

type Phys = { mode: 0 | 1 | 2 | 3 | 4; dx: number; dy: number; rot: number; vx: number; vy: number; vr: number; ret0: number; strollAt?: number }
const freshPhys = (): Phys[] => PEOPLE.map(() => ({ mode: 0, dx: 0, dy: 0, rot: 0, vx: 0, vy: 0, vr: 0, ret0: 0 }))

const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const dirOf = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]
const at = (o: Pt, deg: number, r: number): Pt => {
  const d = dirOf(deg)
  return [o[0] + d[0] * r, o[1] + d[1] * r]
}
const easeIO = (t: number) => {
  const x = clamp(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

type Layout = { visL: number; k: number; xc: number; L: number; R: number; base: number }

type Sim = {
  started: boolean
  t0: number
  t: number
  calmAt: number // last cleave done
  exitAt: number // walked out of frame
  reveal: number // left edge of the written Arabic (world x)
  writtenAt: number // the line is fully written
  done: boolean
  phys: Phys[]
  lay: Layout | null
}

const freshSim = (): Sim => ({ started: false, t0: 0, t: 0, calmAt: Infinity, exitAt: Infinity, reveal: Infinity, writtenAt: Infinity, done: false, phys: freshPhys(), lay: null })

/* ------------------------------ choreography ------------------------------ */

// windmill cleaves: overhead → forward-low sends a wave right, under → back sends one left
function phiStorm(t: number) {
  if (t < T_FIRE) return 200
  const u = (t - T_FIRE) / SLASH
  const k = Math.floor(u)
  const s = clamp(((u - k) * SLASH) / SWING)
  return 200 + 180 * (k + s * s * (3 - 2 * s))
}

type Impact = { tj: number; dir: 1 | -1; first: boolean }
function impacts(t: number, calmAt: number): Impact[] {
  const out: Impact[] = []
  for (let j = 0; ; j++) {
    const tj = T_FIRE + j * SLASH + SWING * 0.8
    if (tj > t || tj > calmAt || j > 40) break
    out.push({ tj, dir: j % 2 ? -1 : 1, first: j === 0 })
  }
  return out
}

const CHARGE: Pose = {
  lean: 0.12,
  hipDY: 7,
  tilt: 0.04,
  legs: [
    { a: 0.62, b: 0.75 },
    { a: -0.55, b: 0.1 },
  ],
  arms: [
    { a: 0, b: 0 },
    { a: 0, b: 0 },
  ],
}

function walkPose(ph: number): Pose {
  const leg = (p: number) => ({ a: 0.04 + 0.42 * Math.sin(p), b: 0.08 + 0.75 * Math.max(0, Math.cos(p)) })
  return {
    lean: 0.05,
    hipDY: -1.1 * Math.cos(2 * ph),
    tilt: -0.1,
    legs: [leg(ph), leg(ph + Math.PI)],
    arms: [
      { a: 0, b: 0 },
      { a: -0.42 * Math.sin(ph), b: 0.35 },
    ],
  }
}

/** Put both hands on the grip (or just the front one). */
function grip(p: Pose, g: Pt, angle: number, twoHands = true): Pose {
  const sh = shoulderOf(p)
  const d = dirOf(angle)
  const h1: Pt = [g[0] - d[0] * 3, g[1] - d[1] * 3]
  const h2: Pt = [g[0] - d[0] * 9.5, g[1] - d[1] * 9.5]
  return { ...p, arms: [ikArm(sh, h1), twoHands ? ikArm(sh, h2) : p.arms[1]] }
}
const carry = (p: Pose): Pt => {
  const sh = shoulderOf(p)
  return [sh[0] + 9, sh[1] + 4]
}

type Smear = { c: Pt; a0: number; a1: number; op: number }
type Hero =
  | { view: "front"; x: number; y: number; sx: number; pose: FPose; g: Pt; angle: number; glow: number }
  | { view: "side"; x: number; y: number; sx: number; pose: Pose; g: Pt; angle: number; glow: number; smear: Smear | null }

const PLANTED: Pt = [12, -52]

function heroAt(S: Sim, t: number): Hero | null {
  if (!S.started) return null
  if (t < T_LAND) {
    const u = t / T_LAND
    const p = FRONT.fall
    return { view: "front", x: CX, y: -460 * (1 - u * u), sx: 1, pose: p, g: swordGuardAt(p.rW, -90), angle: -90, glow: 0 }
  }
  if (t < T_PULL + FLIP / 2) {
    const pose = t < T_RISE ? FRONT.land : mixFront(FRONT.land, FRONT.stand, easeIO((t - T_RISE) / (T_PULL - T_RISE)))
    const y = t < T_RISE ? 5 * Math.sin(Math.min(1, ((t - T_LAND) / (T_RISE - T_LAND)) * 4) * Math.PI) : 0
    const sx = t < T_PULL ? 1 : Math.cos((Math.PI * (t - T_PULL)) / FLIP)
    return { view: "front", x: CX, y, sx, pose, g: swordGuardAt(pose.rW, 90), angle: 90, glow: 0 }
  }

  const idle = idlePose(t * 1000)
  const walkAt = S.calmAt + SETTLE + 0.4
  let x = CX
  let sx = 1
  let pose: Pose = idle
  let g: Pt = PLANTED
  let angle = 90
  let glow = 0
  let two = true
  let smear: Smear | null = null

  if (t < T_PULL + FLIP) {
    sx = Math.abs(Math.cos((Math.PI * (t - T_PULL)) / FLIP))
  } else if (t < T_WIND) {
    const q = easeIO((t - T_PULL - FLIP) / (T_WIND - T_PULL - FLIP))
    g = mixPt(PLANTED, carry(idle), q)
    angle = mix(90, 200, q)
  } else if (t < T_FIRE) {
    const w = easeIO((t - T_WIND) / (T_FIRE - T_WIND))
    pose = blendPose(idle, CHARGE, w)
    g = mixPt(carry(pose), at(shoulderOf(pose), 200, REACH), w)
    angle = 200
    glow = w
  } else if (t < S.calmAt) {
    const phi = phiStorm(t)
    const rad = (phi * Math.PI) / 180
    pose = { ...CHARGE, lean: 0.1 + 0.14 * Math.cos(rad), hipDY: 7 + 2 * Math.sin(rad) }
    g = at(shoulderOf(pose), phi, REACH)
    angle = phi
    glow = 1
    const u = (t - T_FIRE) / SLASH
    const k = Math.floor(u)
    const tt = (u - k) * SLASH
    if (tt < SWING + 0.15) {
      const a0 = Math.max(200 + 180 * k, phi - 130)
      const op = tt < SWING ? 0.75 : 0.75 * (1 - (tt - SWING) / 0.15)
      if (phi - a0 > 2) smear = { c: shoulderOf(pose), a0, a1: phi, op }
    }
  } else if (t < S.calmAt + SETTLE) {
    const q = easeIO((t - S.calmAt) / SETTLE)
    const phiC = phiStorm(S.calmAt)
    const end = 200 + 360 * Math.round((phiC - 200) / 360)
    pose = blendPose(CHARGE, idle, q)
    angle = mix(phiC, end, q)
    g = mixPt(at(shoulderOf(pose), angle, REACH), carry(pose), q)
    glow = 1 - q
  } else if (t < walkAt + FLIP) {
    g = carry(idle)
    angle = 200
    two = false
    if (t > walkAt) sx = Math.cos((Math.PI * (t - walkAt)) / FLIP)
  } else {
    const dist = WALK * (t - walkAt - FLIP)
    x = CX - dist
    sx = -1
    pose = walkPose((dist / 170) * Math.PI * 2)
    g = carry(pose)
    angle = 200
    two = false
    if (S.lay && x < S.lay.visL - 140) return null
  }
  return { view: "side", x, y: 0, sx, pose: grip(pose, g, angle, two), g, angle, glow, smear }
}

function sector(c: Pt, a0: number, a1: number, ri: number, ro: number) {
  const p = (a: number, r: number) => {
    const q = at(c, a, r)
    return `${q[0].toFixed(2)} ${q[1].toFixed(2)}`
  }
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${p(a0, ri)} L${p(a0, ro)} A${ro} ${ro} 0 ${large} 1 ${p(a1, ro)} L${p(a1, ri)} A${ri} ${ri} 0 ${large} 0 ${p(a0, ri)} Z`
}

/* ------------------------------ the scene ------------------------------ */

/** Dashed ground line with small code-bracket markers. */
function Backdrop() {
  return (
    <g aria-hidden>
      <line x1={-200} y1={GROUND + 6} x2={1800} y2={GROUND + 6} stroke={INK} strokeWidth={2.6} strokeDasharray="18 10" />
      <g fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round">
        {[120, 410, 690, 980, 1270, 1520].map((x) => (
          <g key={x} transform={`translate(${x} ${GROUND + 6})`}>
            <rect x={-9} y={-7} width={18} height={13} rx={1.5} fill="#ffffff" />
            <path d="M-3 -3 L-6 0 L-3 3 M3 -3 L6 0 L3 3" />
          </g>
        ))}
      </g>
    </g>
  )
}

export default function Crowd({ name }: { name: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const shakeRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const arRef = useRef<SVGTextElement>(null)
  const els = useRef<(SVGGElement | null)[]>([])
  const sim = useRef<Sim>(freshSim())
  const [, setTick] = useState(0)
  const [done, setDone] = useState(false)
  const reduced = useReducedMotion()

  const reg = useCallback((i: number, el: SVGGElement | null) => {
    els.current[i] = el
  }, [])

  // eyes follow the cursor
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const k = ((e.clientX - r.left) / r.width - 0.5) * 6
      el.style.setProperty("--look", `${k.toFixed(2)}px`)
    }
    window.addEventListener("pointermove", onMove)
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  // fit the Arabic between where he starts walking and the visible left edge
  useEffect(() => {
    const layout = () => {
      const w = wrap.current
      const tx = arRef.current
      if (!w || !tx) return
      const sc = Math.max(w.offsetWidth / 1600, w.offsetHeight / 540)
      if (!(sc > 0)) return
      const visL = 800 - w.offsetWidth / sc / 2
      const W = Number.isFinite(tx.getBBox().width) && tx.getBBox().width > 0 ? tx.getBBox().width : 1050
      const visW = 1600 - 2 * visL
      const k = Math.min(1, (visW - 70) / W)
      sim.current.lay = { visL, k, xc: CX, L: CX - (W * k) / 2, R: CX + (W * k) / 2, base: GROUND - 235 + 40 * (1 - k) }
      setTick((n) => (n + 1) % 1e6)
    }
    layout()
    document.fonts?.ready.then(layout)
    window.addEventListener("resize", layout)
    return () => window.removeEventListener("resize", layout)
  }, [])

  const replay = () => {
    const lay = sim.current.lay
    sim.current = { ...freshSim(), lay, started: true, t0: performance.now() }
    if (textRef.current) textRef.current.style.opacity = "1"
    setDone(false)
  }

  useFrame((fr) => {
    const S = sim.current
    if (reduced || !wrap.current) return
    const remaining = document.documentElement.scrollHeight - (fr.y + fr.vh)
    const bandH = wrap.current.offsetHeight
    if (!S.started) {
      if (remaining < bandH * 0.45) {
        S.started = true
        S.t0 = fr.t
      } else return
    }
    if (S.done && remaining > fr.vh) return // finished and out of sight: rest
    const dt = Math.min(0.05, fr.dt / 1000)
    const t = (fr.t - S.t0) / 1000
    S.t = t
    const hits = impacts(t, S.calmAt)

    /* ---- crowd ---- */
    const ts = t - T_FIRE
    let allGone = true
    let allHome = true
    PEOPLE.forEach((p, i) => {
      const ph = S.phys[i]
      const s = p.x >= CX ? 1 : -1
      const dist = Math.abs(p.x - CX) / 800
      const near = 1.2 - 0.65 * dist
      if (t < T_LAND) {
        ph.dx = ph.dy = ph.rot = 0
      } else if (t < T_FIRE) {
        // flinch at the impact... then they all charge in at him from both sides
        const u = (t - T_LAND) / 0.6
        if (u < 1) {
          const fl = Math.sin(Math.PI * u) * (1 - dist * 0.7)
          ph.dx = s * 16 * fl
          ph.dy = -9 * fl
          ph.rot = s * 7 * fl
        } else {
          ph.dx -= s * (95 + 40 * p.will) * dt
          if (s * (p.x + ph.dx - CX) < 120) ph.dx = s * 120 - (p.x - CX)
          ph.dy = -Math.abs(Math.sin(t * 11 + i * 1.3)) * 7
          ph.rot = -s * 9 + Math.sin(t * 11 + i) * 2
        }
        ph.mode = 0
      } else if (S.calmAt === Infinity || ph.mode === 1 || ph.mode === 2) {
        if (ph.mode === 0) ph.mode = 1
        if (ph.mode === 1) {
          // every crescent that reaches them knocks them back a little more
          let G = 0
          for (const h of hits) {
            if (h.dir !== s) continue
            const tHit = h.tj + Math.max(0, Math.abs(p.x - CX) - 70) / 1300
            if (t > tHit) G += Math.exp(-4 * (t - tHit))
          }
          const F = 0.3 + 0.45 * ts + 0.12 * Math.sin(ts * 6 + i) + 0.7 * G
          let pressure = (F * near) / p.will
          if (ts > STORM_MAX) pressure = 9
          // lean into it and keep stepping forward... until they can't
          const push = (pressure < 1.25 ? 70 : 36) * (1.25 - pressure)
          ph.dx -= s * push * dt
          const minGap = 120
          if (s * (p.x + ph.dx - CX) < minGap) ph.dx = s * minGap - (p.x - CX)
          ph.rot = -s * (8 + 16 * Math.min(pressure, 1.5)) + Math.sin(t * 17 + i) * 2.6 * pressure
          ph.dy = -Math.abs(Math.sin(t * 8 + i * 1.7)) * (pressure < 1.15 ? 4 : 1.5)
          if (pressure > 1.5) {
            ph.mode = 2
            ph.vx = s * (560 + Math.random() * 400)
            ph.vy = -(240 + Math.random() * 380)
            ph.vr = s * (380 + Math.random() * 560)
          }
        } else if (ph.mode === 2) {
          ph.dx += ph.vx * dt
          ph.dy += ph.vy * dt
          ph.vy += 560 * dt
          ph.rot += ph.vr * dt
          if (Math.abs(p.x + ph.dx - CX) > 1150 || ph.dy > 650) ph.mode = 3
        }
      } else if (ph.mode === 3 && t > S.exitAt + 0.3) {
        ph.mode = 4
        ph.ret0 = t + Math.random() * 0.8
      }
      if (ph.mode === 4) {
        const e = clamp((t - ph.ret0) / 1.7)
        ph.dx = s * 1150 * (1 - ease(e))
        ph.dy = -Math.abs(Math.sin((t - ph.ret0) * 13)) * 4 * (1 - e)
        ph.rot = s * 4 * (1 - e) * Math.sin((t - ph.ret0) * 13)
        if (e >= 1) {
          ph.mode = 0
          ph.dx = ph.dy = ph.rot = 0
        }
      }
      // back home after the fight: stroll across like pedestrians on a pavement, looping off-screen
      if (ph.mode === 0 && S.exitAt !== Infinity) {
        if (ph.strollAt === undefined) ph.strollAt = t
        const walk = t - ph.strollAt
        const dir = i % 2 ? 1 : -1
        const speed = 34 + ((i * 37) % 36)
        const span = 2000
        const ramp = clamp(walk / 0.8) // ease into the walk instead of starting at full speed
        const wx = p.x + dir * speed * (walk - 0.4 * (1 - ramp) * Math.min(walk, 0.8))
        ph.dx = ((((wx + 200) % span) + span) % span) - 200 - p.x
        const step = walk * (6 + (i % 3)) + i
        ph.dy = -Math.abs(Math.sin(step)) * 3.2 * ramp
        ph.rot = Math.sin(step) * 2.4 * ramp
      }
      if (ph.mode < 3 && t >= T_FIRE) allGone = false
      if (ph.mode !== 0) allHome = false
      const el = els.current[i]
      if (el) el.setAttribute("transform", `translate(${ph.dx.toFixed(1)} ${ph.dy.toFixed(1)}) rotate(${ph.rot.toFixed(1)} ${p.x.toFixed(1)} ${ROW_Y[p.row] + 50})`)
    })
    if (t >= T_FIRE && allGone && S.calmAt === Infinity) S.calmAt = t + 0.5

    /* ---- the walk: writes the line behind him ---- */
    const hero = heroAt(S, t)
    const walkAt = S.calmAt + SETTLE + 0.4
    if (S.lay && t > walkAt + FLIP) {
      const hx = hero ? hero.x : -Infinity
      const pen = S.lay.R - 420 * (t - walkAt - FLIP)
      const next = Math.min(S.reveal, Math.max(S.lay.L, hx + 30, pen))
      if (Number.isFinite(next)) S.reveal = next
      if (!hero && S.exitAt === Infinity) S.exitAt = t
      if (S.reveal <= S.lay.L + 0.5 && S.writtenAt === Infinity) S.writtenAt = t
    }
    if (S.exitAt !== Infinity && t > S.exitAt + 0.3 && allHome && t > S.writtenAt + HOLD + FADE * 1.6 && !S.done) {
      S.done = true
      setDone(true)
    }

    // labels only while they're fighting him
    const fight = t >= T_LAND + 0.2 && S.exitAt === Infinity ? "1" : "0"
    if (wrap.current.dataset.fight !== fight) wrap.current.dataset.fight = fight

    /* ---- camera shake, flash, name ---- */
    let amp = 0
    if (t >= T_LAND) amp += 13 * Math.exp(-(t - T_LAND) * 6)
    for (const h of hits) amp += (h.first ? 16 : 8) * Math.exp(-(t - h.tj) * 7)
    if (t >= T_WIND && t < T_FIRE) amp += 1.4 * clamp((t - T_WIND) / (T_FIRE - T_WIND))
    if (t >= T_FIRE && S.calmAt === Infinity) amp += 1.4
    const sx = (Math.random() - 0.5) * 2 * amp
    const sy = (Math.random() - 0.5) * 2 * amp
    if (shakeRef.current) shakeRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`
    if (flashRef.current) {
      let fl = 0
      if (t >= T_LAND) fl = Math.max(fl, 0.35 * (1 - (t - T_LAND) / 0.25))
      if (hits[0]) fl = Math.max(fl, 0.85 * (1 - (t - hits[0].tj) / 0.45))
      flashRef.current.style.opacity = String(Math.max(0, fl))
    }
    if (textRef.current) {
      textRef.current.style.transform = `translate3d(${(sx * 0.6).toFixed(1)}px, ${(sy * 0.6).toFixed(1)}px, 0)`
      const back = clamp((t - S.writtenAt - HOLD - FADE * 0.5) / FADE)
      textRef.current.style.opacity = String(Math.max(1 - clamp((t - walkAt) / 0.8), back))
    }

    setTick((n) => (n + 1) % 1e6)
  })

  /* ---- what to draw this frame ---- */
  const S = sim.current
  const t = S.t
  const lay = S.lay
  const hero: Hero | null = reduced
    ? { view: "front", x: CX, y: 0, sx: 1, pose: FRONT.stand, g: swordGuardAt(FRONT.stand.rW, 90), angle: 90, glow: 0 }
    : heroAt(S, t)
  const hits = S.started && !reduced ? impacts(t, S.calmAt) : []
  const storm = S.started && t >= T_FIRE && S.calmAt === Infinity
  const stormLvl = storm ? Math.min(1, (t - T_FIRE) * 2) : 0
  const rings: { t0: number; k: number; lime: boolean }[] = []
  if (S.started && !reduced) {
    rings.push({ t0: T_LAND, k: 0.7, lime: false })
    for (const h of hits) rings.push({ t0: h.tj, k: h.first ? 1.5 : 0.9, lime: true })
  }
  const crackOn = S.started && t >= T_LAND && !S.done ? Math.min(1, (t - T_LAND) * 6) * (S.calmAt !== Infinity ? clamp(1 - (t - S.calmAt - 1.5) / 1.5) : 1) : 0
  const reveal = reduced || S.writtenAt !== Infinity ? -1e4 : S.reveal
  const writing = !reduced && lay && S.reveal !== Infinity && S.reveal > lay.L + 1

  return (
    <div ref={wrap} className="absolute inset-0">
      <div ref={shakeRef} className="absolute inset-0 will-change-transform">
        <div
          ref={textRef}
          className="font-display pointer-events-none absolute inset-x-0 top-[2%] select-none text-center text-[clamp(5rem,23vw,22rem)] font-black uppercase leading-none tracking-tight"
          style={{ backgroundImage: "linear-gradient(to bottom, #d2d2cf 0%, #e2e2df 45%, rgba(255,255,255,0) 92%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
          aria-hidden
        >
          {name}.
        </div>
        <svg viewBox="0 -120 1600 540" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <clipPath id="crowd-ground" clipPathUnits="userSpaceOnUse">
              <rect x={-400} y={-600} width={800} height={600} />
            </clipPath>
            <clipPath id="crowd-write" clipPathUnits="userSpaceOnUse">
              <rect x={Number.isFinite(reveal) ? Math.min(reveal, 5000) : 5000} y={-200} width={20000} height={800} />
            </clipPath>
          </defs>

          {/* dashed ground line */}
          <Backdrop />

          {/* manga focus lines + wind */}
          {storm && (
            <g stroke={INK} strokeLinecap="round" opacity={0.2 * stormLvl}>
              {Array.from({ length: 46 }).map((_, k) => {
                const a = (k / 46) * Math.PI * 2 + Math.random() * 0.08
                const r0 = 220 + Math.random() * 60
                const r1 = 1100
                const cy = GROUND - 140
                return (
                  <line
                    key={k}
                    x1={CX + Math.cos(a) * r0}
                    y1={cy + Math.sin(a) * r0 * 0.6}
                    x2={CX + Math.cos(a) * r1}
                    y2={cy + Math.sin(a) * r1 * 0.6}
                    strokeWidth={0.8 + Math.random() * 2.4}
                  />
                )
              })}
            </g>
          )}
          {storm && (
            <g strokeLinecap="round">
              {Array.from({ length: 26 }).map((_, k) => {
                const side = k % 2 ? 1 : -1
                const y = 110 + ((k * 53) % 290)
                const x0 = CX + side * (90 + (((t - T_FIRE) * 820 + k * 97) % 760))
                const len = 40 + ((k * 31) % 70)
                return <line key={k} x1={x0} y1={y} x2={x0 + side * len} y2={y} stroke={k % 3 === 0 ? RED : INK} strokeWidth={k % 3 === 0 ? 3 : 1.4} opacity={0.7 * stormLvl} />
              })}
            </g>
          )}

          {[0, 1].map((row) => (
            <g key={row}>
              {PEOPLE.filter((p) => p.row === row).map((p) => (
                <CrowdPerson key={p.i} p={p} reg={reg} />
              ))}
            </g>
          ))}

          {/* قَدَرُ الله, written behind him as he walks away */}
          {/* the meaning, written behind him as he walks away */}
          <g clipPath="url(#crowd-write)" opacity={Number.isFinite(S.writtenAt) ? 1 - clamp((t - S.writtenAt - HOLD) / FADE) : 1}>
            <g transform={lay ? `translate(${lay.xc.toFixed(1)} ${lay.base.toFixed(1)}) scale(${lay.k.toFixed(3)})` : `translate(${CX} ${GROUND - 235})`}>
              <text ref={arRef} textAnchor="middle" className="font-display" fontSize={150} fontWeight={900} fill={INK} stroke={RED} strokeWidth={6} strokeLinejoin="round" paintOrder="stroke">
                {TITLE}
              </text>
              <text y={50} textAnchor="middle" fontSize={34} fontWeight={600} fill={INK} opacity={0.75} letterSpacing={3}>
                {SUBTITLE}
              </text>
            </g>
          </g>
          {writing && lay && (
            <g>
              <circle cx={S.reveal} cy={lay.base - 50 * lay.k} r={7} fill={RED} stroke={INK} strokeWidth={2} />
              {[0, 1, 2].map((j) => (
                <circle key={j} cx={S.reveal + 10 + j * 9 + Math.random() * 6} cy={lay.base - 50 * lay.k + (Math.random() - 0.5) * 50} r={2.2} fill={RED} />
              ))}
            </g>
          )}

          {/* ground FX */}
          {S.started && t < T_LAND && <ellipse cx={CX} cy={GROUND + 2} rx={18 + 40 * (t / T_LAND)} ry={4 + 4 * (t / T_LAND)} fill={INK} opacity={0.12 + 0.2 * (t / T_LAND)} />}
          {crackOn > 0 && (
            <g stroke={INK} strokeWidth={2.2} fill="none" strokeLinejoin="round" opacity={crackOn}>
              {CRACKS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          )}
          {rings.map(({ t0, k, lime }, i) => {
            const age = t - t0
            if (age < 0 || age > 1.1) return null
            const rx = 30 + age * 760 * k
            return (
              <g key={i} opacity={1 - age / 1.1}>
                <ellipse cx={CX} cy={GROUND} rx={rx} ry={rx * 0.15} fill="none" stroke={INK} strokeWidth={Math.max(0.5, 5 * (1 - age))} />
                {lime && <ellipse cx={CX} cy={GROUND} rx={rx * 0.9} ry={rx * 0.13} fill="none" stroke={RED} strokeWidth={Math.max(0.5, 6 * (1 - age))} />}
              </g>
            )
          })}
          {S.started && t >= T_LAND && t < T_LAND + 1.2 && (
            <g>
              {Array.from({ length: 14 }).map((_, j) => {
                const age = t - T_LAND
                const side = j % 2 ? 1 : -1
                const x = CX + side * age * 280 * (0.35 + (j % 7) / 7)
                const y = GROUND - 6 - age * 34 * ((j % 3) / 2)
                return <circle key={j} cx={x} cy={y} r={8 + age * 26} fill="#f3f3f1" stroke={INK} strokeWidth={1.6} opacity={1 - age / 1.2} />
              })}
            </g>
          )}

          {/* crescent shockwaves off each cleave */}
          {hits.map(({ tj, dir }, i) => {
            const age = t - tj
            if (age < 0 || age > 1.1) return null
            const x = CX + dir * (70 + 1300 * age)
            return (
              <g key={i} transform={`translate(${x.toFixed(1)} ${GROUND - 125}) scale(${dir} 1)`} opacity={1 - (age / 1.1) * 0.6}>
                <path d={CRESCENT_SLASH} fill={RED} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
                <g stroke={INK} strokeWidth={2} strokeLinecap="round">
                  <line x1={-40} y1={-70} x2={-150} y2={-70} />
                  <line x1={-30} y1={0} x2={-190} y2={0} />
                  <line x1={-40} y1={70} x2={-150} y2={70} />
                </g>
              </g>
            )
          })}

          {/* HIM */}
          {hero && (
            <g
              transform={`translate(${hero.x.toFixed(1)} ${(GROUND + hero.y).toFixed(1)}) scale(${(hero.sx * HERO_SCALE).toFixed(3)} ${HERO_SCALE})`}
              style={{ ["--runner-cloth-line" as string]: INK }}
            >
              <g clipPath="url(#crowd-ground)">
                {hero.view === "side" && hero.smear && (
                  <path d={sector(hero.smear.c, hero.smear.a0, hero.smear.a1, REACH + 6, REACH + 103)} fill={RED} fillOpacity={hero.smear.op} stroke={INK} strokeWidth={1.2} strokeOpacity={hero.smear.op} />
                )}
                <Greatsword at={hero.g} angle={hero.angle} glow={hero.glow} line={INK} tint={RED} />
              </g>
              {hero.view === "front" ? <FrontFigure pose={hero.pose} /> : <Figure pose={hero.pose} />}
            </g>
          )}

          <g>
            {PEOPLE.filter((p) => p.row === 2).map((p) => (
              <CrowdPerson key={p.i} p={p} reg={reg} />
            ))}
          </g>
        </svg>
        <div ref={flashRef} className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,#ffffff_0%,#ffe1e3_35%,#e0192b_100%)] opacity-0" />
      </div>

      {done && !reduced && (
        <button
          onClick={replay}
          className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-md bg-[#0b0b0c] px-3 py-1.5 text-[11px] font-medium text-[#ff4d5a] shadow-lg transition hover:-translate-y-0.5"
        >
          <RotateCcw className="h-3 w-3" /> Replay
        </button>
      )}
    </div>
  )
}
