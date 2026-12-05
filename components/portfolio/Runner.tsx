"use client"

import { useId } from "react"

/* ================================================================== */
/* Geometry helpers                                                    */
/* ================================================================== */

export type Pt = [number, number]
const add = (p: Pt, len: number, ang: number): Pt => [p[0] + len * Math.sin(ang), p[1] + len * Math.cos(ang)]
const mixN = (a: number, b: number, t: number) => a + (b - a) * t
const mixP = (a: Pt, b: Pt, t: number): Pt => [mixN(a[0], b[0], t), mixN(a[1], b[1], t)]
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k]
const norm = (a: Pt): Pt => {
  const l = Math.hypot(a[0], a[1]) || 1
  return [a[0] / l, a[1] / l]
}
const f = (n: number) => n.toFixed(2)
const P = (p: Pt) => `${f(p[0])} ${f(p[1])}`

/** A limb segment with rounded ends whose width bulges in the middle (muscle). */
function limb(a: Pt, b: Pt, w0: number, wm: number, w1: number) {
  const u = norm(sub(b, a))
  const n: Pt = [-u[1], u[0]]
  const m = mixP(a, b, 0.5)
  const A1 = plus(a, mul(n, w0))
  const A2 = sub(a, mul(n, w0))
  const B1 = plus(b, mul(n, w1))
  const B2 = sub(b, mul(n, w1))
  const M1 = plus(m, mul(n, wm * 1.18))
  const M2 = sub(m, mul(n, wm * 1.18))
  return `M${P(A1)} Q${P(M1)} ${P(B1)} A${f(w1)} ${f(w1)} 0 0 0 ${P(B2)} Q${P(M2)} ${P(A2)} A${f(w0)} ${f(w0)} 0 0 0 ${P(A1)}Z`
}

/** Closed smooth curve through points (Catmull-Rom). k = 0 gives sharp corners. */
function blob(pts: Pt[], k = 1) {
  const n = pts.length
  let d = `M${P(pts[0])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    const c1 = plus(p1, mul(sub(p2, p0), k / 6))
    const c2 = sub(p2, mul(sub(p3, p1), k / 6))
    d += ` C${P(c1)} ${P(c2)} ${P(p2)}`
  }
  return d + "Z"
}

const OUT = "var(--runner-line)"
const CLOTH = "#0d0d0d"
const SKIN = "#efe3d3"
const SHOE = "#f7f7f5"
export const LIME = "#E0192B"
const SW = 1.6

function Part({ d, fill, sw = SW }: { d: string; fill: string; sw?: number }) {
  return <path d={d} fill={fill} stroke={OUT} strokeWidth={sw} strokeLinejoin="round" />
}

/* ================================================================== */
/* SIDE VIEW (the runner)                                              */
/* Angles: radians from "straight down", positive = facing direction.  */
/* ================================================================== */

type Limb = { a: number; b: number }
export type Pose = {
  lean: number
  hipDY: number
  tilt: number
  legs: [Limb, Limb]
  arms: [Limb, Limb]
}

const THIGH = 24
const SHIN = 24
const TORSO = 31
const UPPER = 16
const FORE = 15

export function runPose(phase: number): Pose {
  const leg = (p: number): Limb => ({ a: 0.08 + 0.62 * Math.sin(p), b: 0.22 + 1.25 * Math.max(0, Math.cos(p)) })
  const arm = (p: number): Limb => ({ a: 0.15 - 0.85 * Math.sin(p), b: 1.45 + 0.3 * Math.sin(p) })
  return {
    lean: 0.26,
    hipDY: -1.5 - 2.2 * Math.cos(2 * phase),
    tilt: -0.05,
    legs: [leg(phase), leg(phase + Math.PI)],
    arms: [arm(phase), arm(phase + Math.PI)],
  }
}

export function tuckPose(): Pose {
  return {
    lean: 0.5,
    hipDY: -6,
    tilt: 0.1,
    legs: [
      { a: 1.45, b: 2.35 },
      { a: 1.15, b: 2.05 },
    ],
    arms: [
      { a: 2.6, b: 0.45 },
      { a: 2.2, b: 0.6 },
    ],
  }
}

/** Standing tall, chin up, arms loose — the aura farm. */
export function idlePose(t: number): Pose {
  const breathe = Math.sin(t / 650)
  return {
    lean: -0.05 + 0.012 * breathe,
    hipDY: 0.5 * breathe,
    tilt: -0.16 + 0.03 * Math.sin(t / 1300),
    legs: [
      { a: 0.15, b: 0.03 },
      { a: -0.13, b: 0.02 },
    ],
    arms: [
      { a: -0.2 + 0.03 * breathe, b: 0.35 },
      { a: 0.24 - 0.03 * breathe, b: 0.4 },
    ],
  }
}

const mixLimb = (a: Limb, b: Limb, t: number): Limb => ({ a: mixN(a.a, b.a, t), b: mixN(a.b, b.b, t) })
export function blendPose(p: Pose, q: Pose, t: number): Pose {
  return {
    lean: mixN(p.lean, q.lean, t),
    hipDY: mixN(p.hipDY, q.hipDY, t),
    tilt: mixN(p.tilt, q.tilt, t),
    legs: [mixLimb(p.legs[0], q.legs[0], t), mixLimb(p.legs[1], q.legs[1], t)],
    arms: [mixLimb(p.arms[0], q.arms[0], t), mixLimb(p.arms[1], q.arms[1], t)],
  }
}

function SideLeg({ hip, l }: { hip: Pt; l: Limb }) {
  const knee = add(hip, THIGH, l.a)
  const shinA = l.a - l.b
  const ankle = add(knee, SHIN, shinA)
  const heel = add(ankle, 2.5, shinA - Math.PI / 2)
  const toe = add(ankle, 8.5, shinA + Math.PI / 2 - 0.12)
  return (
    <g>
      <Part d={limb(hip, knee, 6.4, 6.8, 4.8)} fill={CLOTH} />
      <Part d={limb(knee, ankle, 4.8, 5, 3.3)} fill={CLOTH} />
      <Part d={limb(heel, toe, 3.6, 3.8, 3)} fill={SHOE} />
    </g>
  )
}

function SideArm({ sh, l }: { sh: Pt; l: Limb }) {
  const elbow = add(sh, UPPER, l.a)
  const hand = add(elbow, FORE, l.a + l.b)
  return (
    <g>
      <Part d={limb(sh, elbow, 4.4, 5, 3.6)} fill={SKIN} />
      <Part d={limb(sh, mixP(sh, elbow, 0.55), 5.8, 5.6, 5)} fill={CLOTH} />
      <Part d={limb(elbow, hand, 3.7, 4, 3)} fill={SKIN} />
      <circle cx={hand[0]} cy={hand[1]} r={3.7} fill={SKIN} stroke={OUT} strokeWidth={SW} />
    </g>
  )
}

// chiselled profile: strong brow, straight nose, defined lips, square chin, sharp jaw angle
const SIDE_HEAD = blob([
  [-8, -5],
  [-6, -11],
  [1, -12.6],
  [7, -10.4],
  [9.4, -6.4],
  [9.9, -3.6],
  [10.5, -1.4],
  [12.7, 3],
  [10.5, 4.1],
  [10.7, 5.6],
  [10.2, 7.1],
  [9.8, 9.4],
  [8.2, 11.3],
  [1.6, 10.6],
  [-1.8, 7.6],
  [-5.2, 6.4],
  [-7.8, 3.4],
  [-8.7, 0],
], 0.8)
// full side-swept hair in profile: volume on top, fringe falling forward,
// covers the whole side of the head down to the nape, sideburn in front of the ear
const SIDE_HAIR = blob([
  [11.6, -3],
  [13, -10],
  [10, -17.6],
  [3, -21.4],
  [-4.6, -21],
  [-10.4, -16.6],
  [-12.8, -9],
  [-12.6, -1],
  [-11, 6.4],
  [-7.6, 10],
  [-4.6, 6.6],
  [-1.8, 6.4],
  [2.4, 4.6],
  [3.6, -1.6],
  [5.4, -5.4],
  [8.4, -6.6],
], 0.8)

/** Shoulder joint for a side-view pose (same maths as <Figure>). */
export function shoulderOf(pose: Pose): Pt {
  const hip: Pt = [0, -(THIGH + SHIN + 3.5) + pose.hipDY]
  const u: Pt = [Math.sin(pose.lean), -Math.cos(pose.lean)]
  const fw: Pt = [Math.cos(pose.lean), Math.sin(pose.lean)]
  return plus(plus(hip, mul(u, TORSO * 0.9)), mul(fw, -0.6))
}

/** Two-bone IK: arm angles that put the hand on `target` (elbow bends downward). */
export function ikArm(sh: Pt, target: Pt): Limb {
  const dx = target[0] - sh[0]
  const dy = target[1] - sh[1]
  const d = Math.min(UPPER + FORE - 0.4, Math.max(2, Math.hypot(dx, dy)))
  const theta = Math.atan2(dx, dy)
  const alpha = Math.acos(Math.min(1, Math.max(-1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))))
  const a = theta - alpha
  const elbow = add(sh, UPPER, a)
  const hand = add(sh, d, theta)
  const fa = Math.atan2(hand[0] - elbow[0], hand[1] - elbow[1])
  return { a, b: fa - a }
}

/** A huge slab greatsword. Local +x runs from the grip to the tip; `glow` 0..1 charges the blade. */
export function Greatsword({ at, angle, glow = 0, line = "#121212", tint = LIME }: { at: Pt; angle: number; glow?: number; line?: string; tint?: string }) {
  const blade = "M2 -6.2 L90 -6.2 L101 0.4 L90 6.2 L2 6.2 Z"
  return (
    <g transform={`translate(${f(at[0])} ${f(at[1])}) rotate(${f(angle)})`}>
      {glow > 0.02 && <path d={blade} fill="none" stroke={tint} strokeWidth={7 * glow} strokeLinejoin="round" opacity={0.85 * glow} />}
      <circle cx={-15.5} cy={0} r={2.8} fill="#2b2b2b" stroke={line} strokeWidth={1.3} />
      <rect x={-14} y={-1.9} width={13.5} height={3.8} rx={1} fill="#1a1a1a" stroke={line} strokeWidth={1.2} />
      <g stroke="rgba(255,255,255,0.35)" strokeWidth={0.6}>
        {[-11, -8, -5, -2.5].map((x) => (
          <line key={x} x1={x} y1={-1.8} x2={x + 1.4} y2={1.8} />
        ))}
      </g>
      <path d={blade} fill={glow > 0.5 ? "#2f3327" : "#3a3a3a"} stroke={line} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M6 -3.6 L88 -3.6" stroke="rgba(255,255,255,0.22)" strokeWidth={0.8} />
      <path d="M6 0 L86 0" stroke={glow > 0.3 ? tint : "rgba(0,0,0,0.45)"} strokeWidth={glow > 0.3 ? 1.6 : 0.9} opacity={glow > 0.3 ? glow : 1} />
      <path d="M30 4.2 l3 -1.4 M58 -4.4 l2.4 1.6 M74 3.6 l2 -1.8" stroke={line} strokeWidth={0.7} opacity={0.7} />
      <rect x={-1.4} y={-9.6} width={4.2} height={19.2} rx={1.2} fill="#262626" stroke={line} strokeWidth={1.3} />
    </g>
  )
}

export function Figure({ pose }: { pose: Pose }) {
  const hip: Pt = [0, -(THIGH + SHIN + 3.5) + pose.hipDY]
  const up = Math.PI - pose.lean
  const u: Pt = [Math.sin(pose.lean), -Math.cos(pose.lean)]
  const fw: Pt = [Math.cos(pose.lean), Math.sin(pose.lean)]
  const T = (t: number, o: number): Pt => plus(plus(hip, mul(u, TORSO * t)), mul(fw, o))
  const shoulder = T(0.9, -0.6)
  const neckBase = T(1.0, 0.6)
  const headC = add(neckBase, 12.5, Math.PI - pose.lean - pose.tilt)
  const rot = ((pose.lean + pose.tilt) * 180) / Math.PI

  // V-taper torso: narrow waist, big chest, lats and traps
  const torso = blob([
    T(-0.04, -6),
    T(-0.04, 5.6),
    T(0.32, 6.2),
    T(0.66, 8.6),
    T(0.9, 6.4),
    T(1.03, 3),
    T(1.04, -3.4),
    T(0.94, -8.4),
    T(0.62, -9.4),
    T(0.28, -6.8),
  ])

  return (
    <g>
      <g opacity={0.9}>
        <SideArm sh={shoulder} l={pose.arms[1]} />
        <SideLeg hip={hip} l={pose.legs[1]} />
      </g>
      <Part d={limb(T(0.94, 0), headC, 4.2, 4.4, 4)} fill={SKIN} />
      <Part d={torso} fill={CLOTH} />
      <path d={`M${P(T(0.7, 9.6))} Q${P(T(0.58, 7))} ${P(T(0.6, 1.5))}`} stroke="rgba(255,255,255,0.28)" strokeWidth={1} fill="none" />
      <SideLeg hip={hip} l={pose.legs[0]} />
      <g transform={`translate(${f(headC[0])} ${f(headC[1])}) rotate(${f(rot)})`}>
        <Part d={SIDE_HEAD} fill={SKIN} />
        <circle cx={-1} cy={1.4} r={2.6} fill={SKIN} stroke={OUT} strokeWidth={1.3} />
        {/* jaw + cheekbone shading */}
        <g stroke={OUT} strokeWidth={0.7} fill="none" opacity={0.4} strokeLinecap="round">
          <path d="M-1.4 7.2 L7.6 10.6" />
          <path d="M3.2 2.4 Q5.4 4.6 7.4 4.6" />
        </g>
        <Part d={SIDE_HAIR} fill={CLOTH} sw={1.4} />
        <g stroke="rgba(255,255,255,0.34)" strokeWidth={0.8} fill="none" strokeLinecap="round">
          <path d="M10.6 -13 Q4 -19.6 -6.4 -17" />
          <path d="M10.2 -9 Q11.8 -6.6 11.2 -4" opacity={0.7} />
          <path d="M-3 -18 Q-10 -12 -10.4 4" opacity={0.55} />
          <path d="M2 -15 Q-5 -9 -6.6 6" opacity={0.45} />
        </g>
        {/* heavy brow, hooded eye, lips */}
        <path d="M5.6 -3.2 L9.6 -2.6" stroke={CLOTH} strokeWidth={1.7} strokeLinecap="round" />
        <path d="M6.2 0 Q7.4 -0.9 8.6 -0.2" stroke={CLOTH} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        <circle cx={7.6} cy={0} r={2.9} fill="rgba(255,255,255,0.15)" stroke={CLOTH} strokeWidth={1.1} />
        <path d="M4.7 -0.4 L-0.4 0.6" stroke={CLOTH} strokeWidth={1} strokeLinecap="round" />
        <path d="M8.4 6.4 L10.3 6.2" stroke={CLOTH} strokeWidth={1.1} strokeLinecap="round" />
      </g>
      <circle cx={shoulder[0]} cy={shoulder[1]} r={5.4} fill={CLOTH} stroke={OUT} strokeWidth={SW} />
      <SideArm sh={shoulder} l={pose.arms[0]} />
    </g>
  )
}

/** Rising wisps, sparks and a ground ring. `on` is 0..1. */
export function Aura({ on }: { on: number }) {
  const id = useId().replace(/:/g, "")
  const flames = [
    { x: -24, h: 58, d: 0, dur: 1.5 },
    { x: -14, h: 82, d: 0.4, dur: 1.3 },
    { x: -4, h: 96, d: 0.15, dur: 1.6 },
    { x: 7, h: 88, d: 0.7, dur: 1.4 },
    { x: 17, h: 74, d: 0.25, dur: 1.5 },
    { x: 26, h: 54, d: 0.55, dur: 1.2 },
    { x: -30, h: 38, d: 0.9, dur: 1.7 },
    { x: 31, h: 40, d: 1.1, dur: 1.6 },
  ]
  const sparks = [-26, -12, 0, 10, 22, -18, 16, 4]
  return (
    <g opacity={on} style={{ transition: "opacity 0.25s" }} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--aura)" stopOpacity="0.85" />
          <stop offset="0.6" stopColor="var(--aura)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--aura)" stopOpacity="0" />
        </linearGradient>
        <filter id={`b${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <ellipse className="aura-ring" cx={0} cy={0} rx={34} ry={6} fill="none" stroke="var(--aura)" strokeOpacity={0.8} />
      <ellipse cx={0} cy={0} rx={30} ry={4.5} fill="var(--aura)" opacity={0.25} />
      <g filter={`url(#b${id})`}>
        {flames.map((fl, i) => (
          <path
            key={i}
            className="aura-flame"
            style={{ ["--delay" as string]: `${fl.d}s`, ["--dur" as string]: `${fl.dur}s` }}
            d={`M${fl.x - 9} 0 C${fl.x - 11} ${-fl.h * 0.45} ${fl.x - 2} ${-fl.h * 0.7} ${fl.x} ${-fl.h} C${fl.x + 2} ${-fl.h * 0.7} ${fl.x + 11} ${-fl.h * 0.45} ${fl.x + 9} 0 Z`}
            fill={`url(#g${id})`}
          />
        ))}
      </g>
      {sparks.map((x, i) => (
        <circle
          key={i}
          className="aura-spark"
          cx={x}
          cy={-10 - (i % 3) * 18}
          r={1.6}
          fill="var(--aura)"
          style={{ ["--delay" as string]: `${i * 0.27}s`, ["--sx" as string]: `${(i % 2 ? 1 : -1) * (4 + i)}px` }}
        />
      ))}
    </g>
  )
}

/* ================================================================== */
/* FRONT VIEW (landing, power-up, poses)                               */
/* ================================================================== */

export type FPose = {
  P: Pt // pelvis
  N: Pt // base of neck
  H: Pt // head centre
  tilt: number // degrees
  lE: Pt
  lW: Pt
  rE: Pt
  rW: Pt
  lK: Pt
  lF: Pt
  rK: Pt
  rF: Pt
  mouth: number // 0 closed .. 1 screaming
  brow: number // 0 relaxed .. 1 furious
  eyes: number // 1 open .. 0 shut / looking down
}

export const FRONT: Record<"fall" | "land" | "stand" | "charge" | "burst" | "proud", FPose> = {
  fall: {
    P: [0, -52], N: [0, -84], H: [0, -98], tilt: 0,
    lE: [-15, -100], lW: [-3, -117], rE: [15, -100], rW: [3, -117],
    lK: [-15, -36], lF: [-13, -16], rK: [13, -40], rF: [11, -20],
    mouth: 0.2, brow: 0.6, eyes: 1,
  },
  land: {
    P: [2, -25], N: [-2, -51], H: [-3, -62], tilt: 8,
    lE: [-32, -58], lW: [-47, -72], rE: [25, -38], rW: [31, -52],
    lK: [-21, -31], lF: [-21, 0], rK: [11, -3], rF: [17, -6],
    mouth: 0, brow: 0.9, eyes: 0.2,
  },
  stand: {
    P: [0, -51], N: [0, -83], H: [0, -96], tilt: 0,
    lE: [-21, -63], lW: [-22, -44], rE: [26, -64], rW: [31, -58],
    lK: [-9, -26], lF: [-11, 0], rK: [9, -26], rF: [11, 0],
    mouth: 0, brow: 0.5, eyes: 0.15,
  },
  charge: {
    P: [0, -45], N: [0, -77], H: [0, -91], tilt: 0,
    lE: [-30, -59], lW: [-19, -46], rE: [30, -59], rW: [19, -46],
    lK: [-19, -24], lF: [-27, 0], rK: [19, -24], rF: [27, 0],
    mouth: 0.7, brow: 1, eyes: 1,
  },
  burst: {
    P: [0, -46], N: [0, -78], H: [0, -93], tilt: 0,
    lE: [-29, -57], lW: [-35, -39], rE: [29, -57], rW: [35, -39],
    lK: [-19, -24], lF: [-28, 0], rK: [19, -24], rF: [28, 0],
    mouth: 1, brow: 1, eyes: 1,
  },
  proud: {
    P: [0, -51], N: [0, -83], H: [0, -97], tilt: -3,
    lE: [-21, -63], lW: [9, -65], rE: [21, -61], rW: [-9, -67],
    lK: [-11, -26], lF: [-14, 0], rK: [11, -26], rF: [14, 0],
    mouth: 0, brow: 0.4, eyes: 1,
  },
}

export function mixFront(a: FPose, b: FPose, t: number): FPose {
  const o = {} as FPose
  for (const k of Object.keys(a) as (keyof FPose)[]) {
    const av = a[k]
    const bv = b[k]
    ;(o as Record<string, unknown>)[k] = Array.isArray(av) ? mixP(av as Pt, bv as Pt, t) : mixN(av as number, bv as number, t)
  }
  return o
}

// long face, high cheekbones, sharp jaw, square chin
const FACE = blob([
  [-8.6, -6],
  [-7.6, -11.8],
  [0, -13.4],
  [7.6, -11.8],
  [8.6, -6],
  [8.9, 0],
  [8.4, 4.6],
  [7.1, 8.2],
  [3.4, 11.9],
  [0, 12.8],
  [-3.4, 11.9],
  [-7.1, 8.2],
  [-8.4, 4.6],
  [-8.9, 0],
], 0.8)

// medium-length messy hair: curtain fringe over the forehead, covers the ears
const HAIR = [
  "M-11.2 4.6 C-13.2 -2 -13.4 -12 -9.6 -17.8 C-6 -23 5 -23.6 9.8 -18.4",
  "C13.6 -14 13.6 -4 11.4 4.6 C10.6 0.4 9.6 -3 8.4 -5.2 C7 -3.6 5 -2.6 3 -2.6",
  "C2.4 -6 1.4 -9 0.6 -11.4 C-0.6 -8.8 -2.6 -4.6 -4.6 -3.2 C-6.4 -3.6 -7.8 -4.8 -8.4 -5.6",
  "C-9.4 -2.6 -10.2 1 -11.2 4.6 Z",
].join(" ")

function FrontArm({ S, E, W }: { S: Pt; E: Pt; W: Pt }) {
  const k = norm(sub(W, E))
  return (
    <g>
      <Part d={limb(S, E, 4.2, 4.8, 3.6)} fill={SKIN} />
      <Part d={limb(S, mixP(S, E, 0.55), 6, 5.8, 5.2)} fill={CLOTH} />
      <circle cx={S[0]} cy={S[1]} r={4.6} fill={CLOTH} />
      <Part d={limb(E, W, 3.6, 3.9, 3)} fill={SKIN} />
      <circle cx={W[0]} cy={W[1]} r={3.7} fill={SKIN} stroke={OUT} strokeWidth={SW} />
      <path
        d={`M${P(plus(W, [-k[1] * 3, k[0] * 3]))} L${P(plus(W, [k[1] * 3, -k[0] * 3]))}`}
        stroke={OUT}
        strokeWidth={0.9}
        opacity={0.7}
      />
    </g>
  )
}

function FrontLeg({ H, K, F }: { H: Pt; K: Pt; F: Pt }) {
  return (
    <g>
      <Part d={limb(H, K, 6.4, 6.6, 5)} fill={CLOTH} />
      <Part d={limb(K, F, 5, 4.8, 3.8)} fill={CLOTH} />
      <ellipse cx={F[0]} cy={F[1] + 0.5} rx={6.4} ry={3.6} fill={SHOE} stroke={OUT} strokeWidth={SW} />
    </g>
  )
}

/** The hero, facing the viewer. `power` morphs the hair and brightens it. */
export function FrontFigure({ pose: p, power = 0 }: { pose: FPose; power?: number }) {
  const u = norm(sub(p.N, p.P)) // up the spine
  const r: Pt = [-u[1], u[0]] // to the viewer's right
  const L = Math.hypot(p.N[0] - p.P[0], p.N[1] - p.P[1])
  const at = (t: number, o: number): Pt => plus(plus(p.P, mul(u, L * t)), mul(r, o))
  const Sl = plus(plus(p.N, mul(u, -3)), mul(r, -14.5))
  const Sr = plus(plus(p.N, mul(u, -3)), mul(r, 14.5))
  const Hl = at(0, -7)
  const Hr = at(0, 7)

  const torso = blob([
    at(1.02, -6.5),
    plus(Sl, plus(mul(u, 2), mul(r, -1))),
    at(0.62, -13.4),
    at(0.27, -10),
    at(-0.05, -10.6),
    at(-0.05, 10.6),
    at(0.27, 10),
    at(0.62, 13.4),
    plus(Sr, plus(mul(u, 2), mul(r, 1))),
    at(1.02, 6.5),
  ])
  const b = p.brow * 1.6

  return (
    <g>
      <FrontLeg H={Hl} K={p.lK} F={p.lF} />
      <FrontLeg H={Hr} K={p.rK} F={p.rF} />
      <Part d={limb(p.N, p.H, 5.6, 5.8, 5.4)} fill={SKIN} />
      <Part d={torso} fill={CLOTH} />
      {/* crew neck + a couple of folds */}
      <path d={`M${P(at(1.0, -4.6))} Q${P(at(0.9, 0))} ${P(at(1.0, 4.6))}`} stroke="rgba(255,255,255,0.4)" strokeWidth={0.9} fill="none" />
      <g stroke="rgba(255,255,255,0.18)" strokeWidth={0.8} fill="none">
        <path d={`M${P(at(0.55, -9))} Q${P(at(0.4, -5))} ${P(at(0.3, -6.5))}`} />
        <path d={`M${P(at(0.5, 8.5))} Q${P(at(0.35, 5))} ${P(at(0.2, 7))}`} />
      </g>
      <g transform={`translate(${f(p.H[0])} ${f(p.H[1])}) rotate(${f(p.tilt)})`}>
        <circle cx={-9.7} cy={1} r={2.7} fill={SKIN} stroke={OUT} strokeWidth={1.3} />
        <circle cx={9.7} cy={1} r={2.7} fill={SKIN} stroke={OUT} strokeWidth={1.3} />
        <Part d={FACE} fill={SKIN} />
        {/* cheekbone hollows, jaw, chin */}
        <g stroke={OUT} strokeWidth={0.7} fill="none" opacity={0.28} strokeLinecap="round">
          <path d="M-7.6 1.6 Q-5.8 4.6 -4.4 5.6" />
          <path d="M7.6 1.6 Q5.8 4.6 4.4 5.6" />
          <path d="M-0.9 11.2 Q0 11.8 0.9 11.2" />
        </g>
        {/* low, straight brows */}
        <path d={`M-7 ${f(-2.6 - 0.2 * b)} L-2.2 ${f(-1.8 + b)}`} stroke={CLOTH} strokeWidth={1.8} strokeLinecap="round" />
        <path d={`M7 ${f(-2.6 - 0.2 * b)} L2.2 ${f(-1.8 + b)}`} stroke={CLOTH} strokeWidth={1.8} strokeLinecap="round" />
        {/* hooded eyes */}
        {p.eyes > 0.5 ? (
          <>
            <path d="M-6.2 1.4 Q-4.2 0.2 -2.2 1.2" stroke={CLOTH} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <path d="M6.2 1.4 Q4.2 0.2 2.2 1.2" stroke={CLOTH} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <circle cx={-4.1} cy={1.7} r={0.95} fill={CLOTH} />
            <circle cx={4.1} cy={1.7} r={0.95} fill={CLOTH} />
          </>
        ) : (
          <>
            <path d="M-6.2 1.6 Q-4.2 0.8 -2.2 1.6" stroke={CLOTH} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <path d="M6.2 1.6 Q4.2 0.8 2.2 1.6" stroke={CLOTH} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <path d="M-5.4 2.6 Q-4.2 3.1 -3 2.6 M5.4 2.6 Q4.2 3.1 3 2.6" stroke={CLOTH} strokeWidth={0.6} fill="none" opacity={0.5} />
          </>
        )}
        {/* round glasses */}
        <g fill="rgba(255,255,255,0.14)" stroke={CLOTH} strokeWidth={1.15}>
          <circle cx={-4.2} cy={1.5} r={3.5} />
          <circle cx={4.2} cy={1.5} r={3.5} />
        </g>
        <path d="M-0.8 1.1 Q0 0.5 0.8 1.1 M-7.7 0.9 L-9.2 0.3 M7.7 0.9 L9.2 0.3" stroke={CLOTH} strokeWidth={1} fill="none" strokeLinecap="round" />
        {/* straight nose */}
        <path d="M0.4 -0.6 L1.2 5.6 Q0.4 6.6 -1 6.1" stroke={CLOTH} strokeWidth={0.95} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {p.mouth > 0.35 ? (
          <path
            d={`M-3.4 8.4 Q0 ${f(7.6)} 3.4 8.4 Q${f(2.6)} ${f(8.6 + 2.4 * p.mouth)} 0 ${f(8.8 + 2.6 * p.mouth)} Q${f(-2.6)} ${f(8.6 + 2.4 * p.mouth)} -3.8 8.4Z`}
            fill={CLOTH}
            stroke={CLOTH}
            strokeWidth={0.8}
          />
        ) : (
          <>
            <path d="M-2.6 8.6 Q0 8.2 2.6 8.6" stroke={CLOTH} strokeWidth={1} fill="none" strokeLinecap="round" />
            <path d="M-1.6 10 Q0 10.5 1.6 10" stroke={CLOTH} strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.5} />
          </>
        )}
        <path d={HAIR} fill={CLOTH} stroke={OUT} strokeWidth={1.5} strokeLinejoin="round" />
        <g stroke="rgba(255,255,255,0.34)" strokeWidth={0.75} fill="none" strokeLinecap="round">
          <path d="M0.4 -12 C3 -17 8 -18 10.6 -12" />
          <path d="M0 -12 C-3 -17 -8 -17.4 -10.8 -10" />
          <path d="M1.6 -10 C3 -6.6 4.4 -4.6 6 -3.6" opacity={0.6} />
          <path d="M-1 -10 C-2 -6.6 -3.4 -4.6 -5.6 -3.6" opacity={0.6} />
          <path d="M11.4 -9 C12 -4 11.6 0 10.6 3" opacity={0.45} />
        </g>
      </g>
      <FrontArm S={Sl} E={p.lE} W={p.lW} />
      <FrontArm S={Sr} E={p.rE} W={p.rW} />
    </g>
  )
}

/** Static hero in a calm proud pose (used as the portrait placeholder). */
export function StandingHero({ aura = 1, className = "" }: { aura?: number; className?: string }) {
  return (
    <svg viewBox="-60 -140 120 150" className={className} aria-hidden>
      <Aura on={aura} />
      <FrontFigure pose={FRONT.proud} power={0} />
    </svg>
  )
}
