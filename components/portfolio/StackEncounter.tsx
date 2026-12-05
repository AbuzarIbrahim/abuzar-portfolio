"use client"

import { useId } from "react"
import { CARRY_ANGLE, CRESCENT_SLASH, blendPose, type Pose } from "./Runner"
import { clamp, lerp } from "./motion"
import ApostleArt, { APOSTLE_LABEL_Y, type ApostleForm } from "./ApostleArt"

const smooth = (t: number) => t * t * (3 - 2 * t)
export const ENCOUNTER_INTERVAL = 5500

const GUARD: Pose = {
  lean: 0.19, hipDY: 4, tilt: -0.14,
  legs: [{ a: 0.48, b: 0.78 }, { a: -0.28, b: 0.2 }],
  arms: [{ a: 0.9, b: 0.83 }, { a: 1.15, b: 0.5 }],
}
const COIL: Pose = {
  lean: 0.54, hipDY: 10, tilt: -0.46,
  legs: [{ a: 0.66, b: 1.32 }, { a: -0.18, b: 0.88 }],
  arms: [{ a: 1.1, b: 0.47 }, { a: -1.2, b: 0.56 }],
}
const COUNTER: Pose = {
  lean: 0.75, hipDY: -4, tilt: -0.42,
  legs: [{ a: 1.38, b: 1.65 }, { a: -0.71, b: 1.03 }],
  arms: [{ a: -0.66, b: 0.82 }, { a: 1.5, b: 0.33 }],
}
const LAND: Pose = {
  lean: 0.31, hipDY: 8, tilt: -0.28,
  legs: [{ a: 0.61, b: 1.29 }, { a: 0.25, b: 1.14 }],
  arms: [{ a: 0.55, b: 0.68 }, { a: 1.05, b: 0.35 }],
}
const OVERHEAD: Pose = {
  lean: 0.3, hipDY: -3, tilt: -0.22,
  legs: [{ a: 0.84, b: 1.12 }, { a: -0.62, b: 0.92 }],
  arms: [{ a: 0.92, b: 0.54 }, { a: 2.53, b: 0.39 }],
}
const LUNGE: Pose = {
  lean: 0.67, hipDY: 7, tilt: -0.5,
  legs: [{ a: 0.74, b: 1.18 }, { a: -0.62, b: 0.16 }],
  arms: [{ a: -0.42, b: 0.57 }, { a: 1.32, b: 0.21 }],
}

const OPPONENTS = [
  { name: "Stress", color: "#ff5367", shape: "armor" },
  { name: "Doubt", color: "#ad91fb", shape: "wings" },
  { name: "Distraction", color: "#ffb46e", shape: "crawler" },
  { name: "Burnout", color: "#ff7565", shape: "brute" },
  { name: "Fear of Failure", color: "#aa9afb", shape: "wraith" },
  { name: "Overthinking", color: "#ff9096", shape: "serpent" },
  { name: "Comparison", color: "#ffc182", shape: "armor" },
  { name: "Scope Creep", color: "#ed798b", shape: "wings" },
  { name: "Procrastination", color: "#b8a0ff", shape: "crawler" },
  { name: "Imposter Syndrome", color: "#f08c9b", shape: "brute" },
  { name: "Rejection", color: "#fe9b77", shape: "wraith" },
  { name: "Deadlines", color: "#ffa6a6", shape: "serpent" },
] satisfies { name: string; color: string; shape: ApostleForm }[]
const STRIKES = [
  { time: 1770, dir: 1, x: 36, y: -72, angle: -23, height: 0.49, duration: 395 },
  { time: 2660, dir: -1, x: 32, y: -57, angle: 29, height: 0.51, duration: 395 },
  { time: 3630, dir: 1, x: 26, y: -54, angle: -2, height: 0.34, duration: 410 },
] as const
const SLASH_SPEED = 0.53
const WAVE_POSITIONS = [
  { strike: 0, x: 108, y: 0, arrive: 480 },
  { strike: 1, x: 111, y: 0, arrive: 520 },
  { strike: 0, x: 188, y: -37, arrive: 650 },
  { strike: 1, x: 190, y: -31, arrive: 720 },
  { strike: 2, x: 143, y: -6, arrive: 2220 },
] as const

type HeroBeat = { time: number; pose?: Pose; x: number; lift: number; rot: number; blade: number; trail: number }
const HERO_BEATS: HeroBeat[] = [
  { time: 0, x: 0, lift: 0, rot: 0, blade: CARRY_ANGLE, trail: 0 },
  { time: 1090, pose: GUARD, x: 0, lift: 0, rot: -3, blade: -77, trail: 0 },
  { time: 1480, pose: COIL, x: -12, lift: 0, rot: 8, blade: -155, trail: 0 },
  { time: 1650, pose: COUNTER, x: 8, lift: 29, rot: -12, blade: 14, trail: 0.56 },
  { time: 1790, pose: COUNTER, x: 29, lift: 43, rot: -9, blade: -83, trail: 1 },
  { time: 1960, pose: LAND, x: 28, lift: 9, rot: 9, blade: -101, trail: 0.16 },
  { time: 2140, pose: GUARD, x: 12, lift: 0, rot: 0, blade: -106, trail: 0 },
  { time: 2450, pose: OVERHEAD, x: -6, lift: 34, rot: -13, blade: -114, trail: 0.25 },
  { time: 2670, pose: OVERHEAD, x: -28, lift: 27, rot: 24, blade: 32, trail: 1 },
  { time: 2870, pose: LAND, x: -32, lift: 0, rot: 9, blade: 55, trail: 0.16 },
  { time: 3070, pose: GUARD, x: -21, lift: 0, rot: 0, blade: -104, trail: 0 },
  { time: 3430, pose: COIL, x: -21, lift: 0, rot: -6, blade: -162, trail: 0 },
  { time: 3640, pose: LUNGE, x: 22, lift: 2, rot: 7, blade: 5, trail: 1 },
  { time: 3830, pose: LAND, x: 38, lift: 0, rot: 9, blade: 21, trail: 0.3 },
  { time: 4260, pose: GUARD, x: 25, lift: 0, rot: 0, blade: -103, trail: 0 },
  { time: 4810, x: 0, lift: 0, rot: 0, blade: CARRY_ANGLE, trail: 0 },
  { time: 4980, x: 0, lift: 0, rot: 0, blade: CARRY_ANGLE, trail: 0 },
]

const ramp = (time: number, start: number, end: number) => smooth(clamp((time - start) / (end - start)))
const progress = (time: number, start: number, length: number) => clamp((time - start) / length)

export function sampleEncounter(time: number, round: number, base: Pose, mobile: boolean) {
  if (time < 450 || time >= 4980) return undefined

  const next = HERO_BEATS.findIndex((beat) => beat.time > time)
  const a = HERO_BEATS[next - 1]
  const b = HERO_BEATS[next]
  const t = ramp(time, a.time, b.time)
  const distance = mobile ? 0.83 : 1
  const dir = time >= 2140 && time < 3100 ? -1 : 1
  const slashes = STRIKES.flatMap((strike) => {
    const elapsed = time - strike.time
    if (elapsed < 0 || elapsed >= strike.duration) return []
    return [{
      ...strike,
      x: strike.dir * (strike.x + SLASH_SPEED * elapsed) * distance,
      opacity: 1 - ramp(time, strike.time + 170, strike.time + strike.duration),
    }]
  })

  return {
    wave: WAVE_POSITIONS.map((position, i) => {
      const strike = STRIKES[position.strike]
      const hitAt = strike.time + (position.x - strike.x) / SLASH_SPEED
      return {
        opponent: OPPONENTS[(round + i) % OPPONENTS.length],
        x: position.x * distance,
        y: position.y,
        side: strike.dir,
        arrive: ramp(time, position.arrive, strike.time - 130),
        split: progress(time, hitAt, 620),
        cutY: strike.y - position.y,
        cutAngle: strike.angle,
      }
    }),
    hero: {
      pose: blendPose(a.pose ?? base, b.pose ?? base, t),
      rot: lerp(a.rot, b.rot, t),
      blade: lerp(a.blade, b.blade, t),
      trail: lerp(a.trail, b.trail, t),
    },
    dir,
    heroX: lerp(a.x, b.x, t) * distance,
    heroY: -lerp(a.lift, b.lift, t),
    slashes,
    dust: progress(time, 2860, 280),
  }
}

export type StackEncounterFrame = NonNullable<ReturnType<typeof sampleEncounter>>
export type EncounterEnemy = StackEncounterFrame["wave"][number]

const DEMON = 0.68
const PARTICLES = Array.from({ length: 18 }, (_, i) => i)

function ArmorArt({ color, plate, reach }: { color: string; plate: string; reach: number }) {
  const edge = "#776a80"
  return (
    <>
      <path d="M13 -108 L44 -131 L57 -126 L54 -108 L68 -101 L61 -89 L48 -83 L59 -70 L37 -63 L19 -67Z" fill="#34232b" stroke={color} strokeWidth="1.4" />
      <path d="M30 -99 Q69 -87 75 -60 L64 -64 L81 -44 L60 -49 L70 -30 L43 -41 Q52 -26 60 -19 L28 -33 L15 -65Z" fill="#261827" stroke="#53364d" strokeWidth="1.5" />
      <g fill={plate} stroke={edge} strokeWidth="1.5">
        <path d="M12 -57 L26 -54 L38 -32 L33 -16 L47 -4 L45 1 L26 1 L19 -15 L20 -30 L4 -42Z" />
        <path d="M-15 -58 L9 -52 L-2 -31 L-15 -17 L-18 -5 L-13 1 L-38 1 L-37 -5 L-31 -21 L-23 -42Z" />
        <path d="M-21 -107 L4 -111 L34 -101 L39 -81 L23 -72 L17 -54 L4 -44 L-23 -52 L-29 -72 L-43 -83 L-40 -96Z" />
        <path d="M16 -103 L37 -119 L51 -112 L47 -101 L42 -91 L25 -88Z" />
        <path d="M-26 -101 L-47 -112 L-56 -105 L-51 -92 L-33 -83 L-20 -87Z" />
        <path d="M-22 -56 L-8 -63 L7 -59 L18 -54 L13 -44 L-6 -41 L-21 -47Z" />
      </g>
      <path d="M-30 -91 L-7 -84 L13 -91 L22 -100 M-25 -81 L-7 -74 L12 -81 M-23 -72 L-5 -65 L10 -72 M-15 -29 L-23 -20 M23 -31 L30 -25" fill="none" stroke="#9a8598" strokeOpacity=".65" strokeWidth="1.5" />
      <path d="M-33 -96 L-12 -89 L1 -94 L-9 -76 L-4 -81 L15 -95 M-27 -54 L-9 -49 L3 -52 M-23 -17 L-28 -7 M32 -16 L36 -8" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M-23 -105 L-37 -129 L-33 -151 L-24 -137 L-17 -133 L-7 -138 L8 -138 L21 -153 L18 -132 L25 -115 L17 -104 L0 -98 L-13 -101Z" fill={plate} stroke={edge} strokeWidth="1.7" />
      <path d="M-30 -143 L-28 -129 L-20 -119 M19 -145 L11 -130 L14 -124 M-6 -136 L-12 -127 L-7 -122" fill="none" stroke={color} strokeWidth="1.25" />
      <path d="M-27 -121 L-18 -116 L-9 -116 L-4 -122 L8 -123 L15 -120 L8 -110 L-4 -104 L-17 -107Z" fill="#100b14" />
      <path d="M-25 -119 L-15 -115 L-23 -115Z M-9 -116 L6 -120 L1 -115Z" fill="#fff2df" stroke={color} strokeWidth="1.55" />
      <path d="M-18 -108 L-12 -111 L-6 -109 M1 -109 L8 -114" fill="none" stroke={edge} strokeWidth="1.15" />
      <g transform={`translate(-29 -87) rotate(${reach}) scale(.82) translate(29 87)`}>
        <path d="M-29 -93 L-43 -96 L-66 -83 L-79 -77 L-76 -64 L-57 -65 L-36 -73 L-22 -84Z" fill={plate} stroke={edge} strokeWidth="1.5" />
        <path d="M-77 -79 L-102 -79 L-110 -75 L-84 -72 L-105 -68 L-111 -63 L-81 -65 L-95 -59 L-100 -54 L-76 -62 L-67 -71Z" fill="#211521" stroke={color} strokeWidth="1.45" />
        <path d="M-73 -75 L-53 -81 L-42 -87 M-64 -70 L-52 -74" fill="none" stroke={color} strokeWidth="1.25" />
      </g>
    </>
  )
}

function DemonBody({ opponent, plate, reach }: { opponent: EncounterEnemy["opponent"]; plate: string; reach: number }) {
  return opponent.shape === "armor" ? (
    <ArmorArt color={opponent.color} plate={plate} reach={reach} />
  ) : (
    <ApostleArt form={opponent.shape} color={opponent.color} plate={plate} reach={reach} />
  )
}

function Demon({ enemy, leftEdge, rightEdge }: { enemy: EncounterEnemy; leftEdge: number; rightEdge: number }) {
  const id = useId().replace(/:/g, "")
  if (enemy.arrive <= 0 || enemy.split >= 1) return null

  const { opponent, side, arrive, split, cutY, cutAngle } = enemy
  const { name, color, shape } = opponent
  const offscreen = side === 1 ? rightEdge + 70 : -(leftEdge + 70)
  const x = lerp(offscreen, side * enemy.x, arrive)
  const y = enemy.y
  const reach = -18 + 30 * Math.sin(arrive * Math.PI * 3)
  const tilt = side * -6 * (1 - arrive)
  const a = cutAngle * side
  const s = split > 0 ? smooth(split) : 0
  const fade = split > 0 ? 1 - smooth(clamp((split - 0.3) / 0.7)) : 1
  const labelW = name.length * 6.2 + 14
  const labelY = APOSTLE_LABEL_Y[shape] * DEMON - 6

  const body = (
    <g transform={`rotate(${tilt} 0 -50) scale(${DEMON * side} ${DEMON})`} strokeLinejoin="round">
      <DemonBody opponent={opponent} plate={`url(#${id}-plates)`} reach={reach} />
    </g>
  )

  return (
    <g className="stack-opponent" transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}-plates`} x1="0" y1="0" x2="0.82" y2="1">
          <stop stopColor="#655568" />
          <stop offset="0.52" stopColor="#352939" />
          <stop offset="1" stopColor="#120e19" />
        </linearGradient>
        <radialGradient id={`${id}-ground`}>
          <stop stopColor={color} stopOpacity=".45" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-up`} clipPathUnits="userSpaceOnUse">
          <rect x={-400} y={-800} width={800} height={800} transform={`translate(0 ${cutY}) rotate(${a})`} />
        </clipPath>
        <clipPath id={`${id}-down`} clipPathUnits="userSpaceOnUse">
          <rect x={-400} y={0} width={800} height={800} transform={`translate(0 ${cutY}) rotate(${a})`} />
        </clipPath>
      </defs>
      {split <= 0 ? (
        <>
          <ellipse cy={0} rx={40} ry={12} fill={`url(#${id}-ground)`} />
          {body}
        </>
      ) : (
        <>
          <ellipse cy={0} rx={40} ry={12} fill={`url(#${id}-ground)`} opacity={fade} />
          <g transform={`translate(${side * 16 * s} ${-22 * s}) rotate(${side * 16 * s} 0 ${cutY})`} opacity={fade}>
            <g clipPath={`url(#${id}-up)`}>{body}</g>
          </g>
          <g transform={`translate(${side * 4 * s} ${6 * s}) rotate(${-side * 5 * s} 0 ${cutY})`} opacity={fade}>
            <g clipPath={`url(#${id}-down)`}>{body}</g>
          </g>
          <ellipse cx={0} cy={-40 - 40 * s} rx={30 * (0.5 + s)} ry={18 * (0.5 + s)} fill={color} opacity={0.25 * (1 - s)} />
          {PARTICLES.map((i) => {
            const px = ((i * 37) % 60) - 30
            const py0 = -((i * 53) % 100) * 0.9 - 4
            return (
              <circle
                key={i}
                cx={px + side * 10 * s}
                cy={py0 - 70 * s * (0.6 + (i % 5) / 6)}
                r={(2.2 + (i % 3)) * (1 - s * 0.6)}
                fill={i % 3 === 0 ? "#E0192B" : i % 3 === 1 ? color : "#2a1f2e"}
                opacity={Math.sin(Math.PI * Math.min(1, split * 1.2)) * 0.9}
              />
            )
          })}
          {split < 0.35 && (
            <g transform={`translate(0 ${cutY}) rotate(${a})`} opacity={1 - split / 0.35} strokeLinecap="round">
              <line x1={-90 * (0.4 + s)} y1={0} x2={90 * (0.4 + s)} y2={0} stroke="#E0192B" strokeWidth={6} />
              <line x1={-90 * (0.4 + s)} y1={0} x2={90 * (0.4 + s)} y2={0} stroke="#fff1e6" strokeWidth={2.5} />
            </g>
          )}
        </>
      )}
      <g transform={`translate(0 ${labelY})`} opacity={1 - smooth(clamp(split * 3))}>
        <rect x={-labelW / 2} y={-7.5} width={labelW} height={15} rx={2} fill="#E0192B" />
        <text y={0} textAnchor="middle" dominantBaseline="central" fontSize={9.5} fontWeight={800} letterSpacing={1.2} fill="#ffffff">
          {name.toUpperCase()}
        </text>
      </g>
    </g>
  )
}

export function OpponentWave({ frame, leftEdge, rightEdge }: { frame: StackEncounterFrame; leftEdge: number; rightEdge: number }) {
  return (
    <>
      {frame.wave.map((enemy, i) => (
        <Demon key={i} enemy={enemy} leftEdge={leftEdge} rightEdge={rightEdge} />
      ))}
    </>
  )
}

export function EncounterEffects({ frame }: { frame: StackEncounterFrame }) {
  return (
    <>
      {frame.slashes.map((s) => (
        <g key={s.time} transform={`translate(${s.x} ${s.y}) rotate(${s.dir * s.angle}) scale(${s.dir * s.height} ${s.height})`} opacity={s.opacity}>
          <path d={CRESCENT_SLASH} fill="#E0192B" stroke="#120a0c" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <g stroke="#120a0c" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke">
            {[-70, 0, 70].map((ly) => (
              <line key={ly} x1={-40} y1={ly} x2={-150} y2={ly} />
            ))}
          </g>
        </g>
      ))}
      {frame.dust > 0 && frame.dust < 1 && (
        <g fill="var(--runner-line)" opacity={0.35 * (1 - frame.dust)}>
          {[-36, -16, 18, 38].map((dx) => (
            <circle key={dx} cx={frame.heroX + dx} cy={-4} r={3 + 10 * frame.dust} />
          ))}
        </g>
      )}
    </>
  )
}
