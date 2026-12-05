"use client"

import { useEffect, useRef, useState } from "react"
import JourneyFigure, { type JourneyPose } from "./JourneyFigure"
import { CARRY_ANGLE, blendPose, handOf, idlePose, runPose, swordGuardAt, swordTipAt, tuckPose, type Pose } from "./Runner"
import { ENCOUNTER_INTERVAL, sampleEncounter, type StackEncounterFrame } from "./StackEncounter"
import { clamp, lerp, useFrame, useReducedMotion } from "./motion"

const smooth = (t: number) => t * t * (3 - 2 * t)
const lerpAngle = (a: number, b: number, t: number) => a + (((((b - a) % 360) + 540) % 360) - 180) * t
const TRANS = 420
const WALL_ANGLE = -77
const WALL_POSE: Pose = {
  lean: 0.35, hipDY: 5, tilt: -0.23,
  legs: [{ a: 1.1, b: 1.25 }, { a: 0.52, b: 0.68 }],
  arms: [{ a: 1.31, b: 0.48 }, { a: 1.58, b: 0.17 }],
}
const CLIMB_ANGLE = -58
const CLIMB_HANG: Pose = {
  lean: 0.1, hipDY: 2, tilt: 0.05,
  legs: [{ a: 0.9, b: 1.4 }, { a: 0.2, b: 0.9 }],
  arms: [{ a: 2.6, b: 0.25 }, { a: 2.85, b: 0.15 }],
}
const CLIMB_PULL: Pose = {
  lean: 0.2, hipDY: -6, tilt: -0.05,
  legs: [{ a: 1.3, b: 1.8 }, { a: 0.6, b: 1.3 }],
  arms: [{ a: 2.2, b: 1.2 }, { a: 2.4, b: 1.1 }],
}
const WALL_TIP = swordTipAt(swordGuardAt(handOf(WALL_POSE, 1), WALL_ANGLE), WALL_ANGLE)
const CLIMB_HANG_TIP = swordTipAt(swordGuardAt(handOf(CLIMB_HANG, 1), CLIMB_ANGLE), CLIMB_ANGLE)
const SCRAPE_SPARKS = [0, 1, 2, 3, 4, 5]

type WallContact = { x: number; y: number; dir: number; heat: number; phase: number; climbing?: boolean; appear?: number }
type BlendSnapshot = { x: number; y: number; scale: number; pose: Pose; blade: number; rot: number }
type JourneyFrame = JourneyPose & {
  x: number; y: number; scale: number; opacity: number; vw: number; vh: number; clip: string
  wall?: WallContact
}

function climbState(t: number) {
  const c = (t / 520) % 1
  const pose = blendPose(CLIMB_HANG, CLIMB_PULL, smooth(c < 0.5 ? c * 2 : 2 - c * 2))
  const tip = swordTipAt(swordGuardAt(handOf(pose, 1), CLIMB_ANGLE), CLIMB_ANGLE)
  return { c, pose, blade: CLIMB_ANGLE, tip }
}

function slideAt(wallX: number, yBase: number, dir: number, scale: number, heat: number, phase: number) {
  return {
    x: wallX - dir * WALL_TIP[0] * scale,
    y: yBase,
    pose: WALL_POSE,
    blade: WALL_ANGLE,
    wall: { x: wallX, y: yBase + WALL_TIP[1] * scale, dir, heat, phase } as WallContact,
  }
}

function climbAt(wallX: number, yBase: number, dir: number, scale: number, t: number) {
  const climb = climbState(t)
  const stabY = yBase + CLIMB_HANG_TIP[1] * scale
  let y = stabY - climb.tip[1] * scale
  if (climb.c > 0.82) y -= Math.sin(Math.PI * (climb.c - 0.82) / 0.18) * 10 * scale
  return {
    x: wallX - dir * climb.tip[0] * scale,
    y,
    pose: climb.pose,
    blade: climb.blade,
    wall: { x: wallX, y: stabY, dir, heat: 0, phase: 0, climbing: true } as WallContact,
  }
}

/** climbK 0 = sliding down dragging the sword, 1 = climbing up on it; values between blend the two. */
function wallMotion(
  wallX: number, yBase: number, dir: number, scale: number,
  climbK: number, t: number, heat: number, phase: number,
): { x: number; y: number; pose: Pose; blade: number; wall: WallContact } {
  if (climbK <= 0.001) return slideAt(wallX, yBase, dir, scale, heat, phase)
  if (climbK >= 0.999) return climbAt(wallX, yBase, dir, scale, t)
  const a = slideAt(wallX, yBase, dir, scale, heat * (1 - climbK), phase)
  const b = climbAt(wallX, yBase, dir, scale, t)
  return {
    x: lerp(a.x, b.x, climbK),
    y: lerp(a.y, b.y, climbK),
    pose: blendPose(a.pose, b.pose, climbK),
    blade: lerpAngle(a.blade, b.blade, climbK),
    wall: climbK > 0.5 ? b.wall : a.wall,
  }
}

function findStackRunner(stack: HTMLElement): HTMLElement | SVGElement | null {
  const svg = [...stack.querySelectorAll<SVGElement>(".sticky > svg, .sticky > div > svg")]
    .filter((el) => !el.closest(".world"))
    .pop()
  if (!svg) return null
  return svg.parentElement?.classList.contains("sticky") ? svg : (svg.parentElement ?? svg)
}

function WallSlide({ x, y, dir, heat, phase, climbing, vw, vh, appear = 1 }: WallContact & { vw: number; vh: number; appear?: number }) {
  return (
    <svg className="journey-wall absolute inset-0 h-full w-full" viewBox={`0 0 ${vw} ${vh}`} style={{ opacity: appear }} aria-hidden>
      <path d={`M${x} 0 H${x + dir * 14} V${vh} H${x} Z`} fill="var(--hair)" />
      <path d={`M${x} 0 V${vh}`} fill="none" stroke="var(--paper)" strokeOpacity={0.24} />
      <path d={`M${x + dir * 4} 0 V${vh}`} fill="none" stroke="var(--paper)" strokeOpacity={0.09} strokeDasharray="3 12" />
      {climbing ? (
        <g>
          <line x1={x} y1={y} x2={x - dir * 7} y2={y + 5} stroke="#121212" strokeWidth={2.2} strokeLinecap="round" />
          <line x1={x} y1={y} x2={x + dir * 5} y2={y - 5} stroke="#E0192B" strokeWidth={1.5} strokeLinecap="round" />
          <line x1={x} y1={y} x2={x + dir * 7} y2={y + 1} stroke="#E0192B" strokeWidth={1.4} strokeLinecap="round" />
          <line x1={x} y1={y} x2={x + dir * 3} y2={y + 6} stroke="#E0192B" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      ) : (
        <>
          <line className="sword-wall-contact" x1={x} y1={y - 18 - 54 * heat} x2={x} y2={y}
            stroke="var(--aura)" strokeWidth={1.2 + heat} strokeOpacity={0.38 + 0.52 * heat} strokeLinecap="round" />
          <circle cx={x} cy={y} r={1.5 + heat} fill={heat > 0.2 ? "#ffb186" : "var(--aura)"} />
          {heat > 0.04 && SCRAPE_SPARKS.map((i) => {
            const travel = (phase + i * 0.173) % 1
            const sx = x - dir * travel * (8 + i * 3)
            const sy = y - travel * (28 + i * 7)
            return (
              <line key={i} x1={sx} y1={sy} x2={sx - dir * (2 + travel * 4)} y2={sy - 4 - travel * 6}
                stroke={i % 2 ? "#ff6d45" : "#ffb186"} strokeWidth={i % 2 ? 1.6 : 1.2} strokeLinecap="round"
                opacity={heat * (1 - travel)} />
            )
          })}
        </>
      )}
    </svg>
  )
}

export default function RunnerJourney() {
  const reducedMotion = useReducedMotion()
  const [scene, setScene] = useState<JourneyFrame | null>(null)
  const landmarks = useRef<{
    origin: HTMLElement; portrait: SVGElement | null; stack: HTMLElement
    stackRunner: HTMLElement | SVGElement | null; footer: HTMLElement; arenas: HTMLElement[]
  } | null>(null)
  const motion = useRef({
    visible: false,
    arena: -1,
    since: 0,
    dir: 1,
    x: 0,
    lastV: 0,
    entryDown: true,
    mode: "",
    transStart: -1e9,
    from: null as BlendSnapshot | null,
    pendingFrom: null as BlendSnapshot | null,
    off: { x: 0, y: 0, scale: 0 },
    transDur: TRANS,
    last: null as BlendSnapshot | null,
    lastScene: null as JourneyFrame | null,
    fade: 0,
    climbK: 0,
    fightK: 0,
    wy: NaN,
  })

  useEffect(() => {
    const origin = document.querySelector<HTMLElement>("[data-journey-origin]")
    const stack = document.getElementById("stack-run")
    const footer = document.getElementById("footer-scene")
    if (!origin || !stack || !footer) return
    const portrait = origin.querySelector<SVGElement>("svg")
    const stackRunner = findStackRunner(stack)
    const arenas = [...document.querySelectorAll<HTMLElement>("[data-journey-arena]")]
    landmarks.current = { origin, portrait, stack, stackRunner, footer, arenas }
    return () => {
      portrait?.style.removeProperty("opacity")
      landmarks.current?.stackRunner?.style.removeProperty("opacity")
    }
  }, [])

  useFrame(({ t, dt, y: scroll, v, vw, vh }) => {
    const stage = landmarks.current
    if (!stage) return
    if (!stage.stackRunner?.isConnected) stage.stackRunner = findStackRunner(stage.stack)
    const state = motion.current
    if (Math.abs(v) > 0.01) state.lastV = v
    const follow = (ms: number) => 1 - Math.exp(-dt / ms)

    // Fade out over ~160ms instead of popping off screen.
    const hide = (instant = false) => {
      if (!state.visible) return
      state.fade = instant ? 0 : state.fade - dt / 160
      if (state.fade > 0.02 && state.lastScene) {
        setScene({ ...state.lastScene, opacity: state.lastScene.opacity * state.fade })
        return
      }
      state.visible = false
      state.arena = -1
      state.mode = ""
      state.from = null
      state.wy = NaN
      state.fade = 0
      state.lastScene = null
      setScene(null)
    }
    if (reducedMotion) {
      stage.portrait?.style.removeProperty("opacity")
      stage.stackRunner?.style.removeProperty("opacity")
      hide(true)
      return
    }

    const stack = stage.stack.getBoundingClientRect()
    const handoff = stack.bottom <= vh && stack.bottom > -vh * 0.6
    const handoffK = handoff ? smooth(clamp((vh - stack.bottom) / (vh * 0.25))) : 0
    if (handoff) {
      if (stage.stackRunner) stage.stackRunner.style.opacity = String(1 - handoffK)
    } else {
      stage.stackRunner?.style.removeProperty("opacity")
    }
    if (stack.top < vh && stack.bottom > vh * 0.02 && !handoff) {
      hide()
      return
    }

    const areas = stage.arenas.map((element, index) => {
      const box = element.getBoundingClientRect()
      return { index, box, visible: Math.min(box.bottom, vh) - Math.max(0, box.top) }
    })
    const area = areas.reduce<typeof areas[number] | undefined>(
      (mostVisible, item) => item.visible > (mostVisible?.visible ?? 0) ? item : mostVisible, undefined,
    )
    const inHandoff = handoff && !(area && area.visible > Math.min(area.box.height * 0.6, vh * 0.4))
    const activeArea = inHandoff ? undefined : area
    const portrait = stage.origin.getBoundingClientRect()
    const inPortrait = !activeArea && !inHandoff && stack.top > 0 && portrait.top < vh * 0.91 && portrait.bottom > 0
    const gutter = Math.min(130, (vw - 1152) / 2 - 10)
    const afterStack = stack.bottom < vh
    const remaining = Math.max(0, document.documentElement.scrollHeight - scroll - vh)
    const finale = stage.footer.getBoundingClientRect()
    const launch = afterStack ? smooth(clamp((vh * 0.9 - remaining) / Math.max(1, vh * 0.9 - finale.height * 0.45))) : 0
    const inGutter = !inPortrait && !activeArea && !inHandoff && afterStack && gutter > 42 && launch < 0.86
    if ((!inPortrait && !activeArea && !inGutter && !inHandoff) || launch >= 1) {
      hide()
      return
    }

    const mode = activeArea ? `arena:${activeArea.index}` : inHandoff ? "handoff" : inPortrait ? "portrait" : "gutter"
    const modeChanged = mode !== state.mode
    if (modeChanged) {
      state.pendingFrom = state.visible && state.fade > 0.5 ? state.last : null
      state.mode = mode
    }
    const isWallMode = mode === "gutter" || mode === "handoff"
    if (!isWallMode) state.wy = NaN
    const smoothWallY = (yBase: number) => {
      state.wy = Number.isNaN(state.wy) || modeChanged ? yBase : state.wy + (yBase - state.wy) * follow(110)
      return state.wy
    }

    const mobile = vw < 768
    const moving = clamp(Math.abs(v) * 0.95)
    // Slide <-> climb eases over ~120ms with a dead zone, so scroll jitter can't flip it back and forth.
    const climbTarget = v < -0.04 ? 1 : v > 0.02 ? 0 : state.climbK > 0.5 ? 1 : 0
    state.climbK += (climbTarget - state.climbK) * follow(120)
    const stageIndex = activeArea?.index ?? -1
    if (state.arena !== stageIndex || !state.visible) {
      state.arena = stageIndex
      state.since = t
      state.entryDown = state.lastV >= 0
      state.fightK = 0
    }
    const age = t - state.since
    const base = blendPose(idlePose(t), runPose(scroll / 27), moving)

    // One size and one wall (the right edge) everywhere outside the hero card, so nothing pops or flies across.
    const S = mobile ? 0.62 : 0.85
    const wallX = vw - (gutter > 42 ? Math.min(20, gutter * 0.2) : 14)
    const wallDir = 1

    let x: number
    let y: number
    let scale: number
    let opacity: number
    let clip = "inset(0)"
    let pose = blendPose(base, tuckPose(), launch * 0.85)
    let rot = launch * 95 + moving * Math.sin(scroll / 180) * 13
    let blade = CARRY_ANGLE
    let trail = moving * launch
    let heroDir = state.dir
    let encounter: StackEncounterFrame | undefined
    let wall: WallContact | undefined
    if (activeArea) {
      const { box, index, visible } = activeArea
      const path = clamp((vh - box.top) / (vh + box.height))
      const groundX = lerp(vw * 0.78, vw * 0.5, path)
      const groundY = box.bottom - Math.min(34, box.height * 0.1)
      const fightX = vw * (mobile ? 0.52 : 0.6)
      scale = S
      opacity = 1 - launch
      if (age < 900) {
        const p = smooth(clamp(age / 900))
        const yBase = state.entryDown ? lerp(box.top + 40 * scale, groundY, p) : lerp(box.bottom + 20 * scale, groundY, p)
        const m = wallMotion(wallX, yBase, wallDir, scale, state.entryDown ? 0 : 1, t, 0.75 * (1 - p * 0.3), (age / 180) % 1)
        x = m.x
        y = m.y
        pose = m.pose
        blade = m.blade
        wall = m.wall
        rot = 0
        heroDir = wallDir
      } else if (age < 1150) {
        const hopT = smooth(clamp((age - 900) / 250))
        const from = wallMotion(wallX, groundY, wallDir, scale, state.entryDown ? 0 : 1, state.since + 900, 0, 0)
        x = lerp(from.x, groundX, hopT)
        y = lerp(from.y, groundY, hopT) - Math.sin(Math.PI * hopT) * 24 * scale
        pose = blendPose(from.pose, base, hopT)
        blade = lerpAngle(from.blade, CARRY_ANGLE, hopT)
        rot = 0
        heroDir = -1
      } else {
        const canFight = visible > Math.min(box.height * 0.6, vh * 0.35) && launch < 0.23
        if (canFight) {
          const fightAge = age - 1150
          encounter = sampleEncounter(fightAge % ENCOUNTER_INTERVAL, Math.floor(fightAge / ENCOUNTER_INTERVAL) + index, base, mobile)
        }
        // Ease into and out of the fight spot instead of snapping between the running lane and it.
        state.fightK += ((canFight ? 1 : 0) - state.fightK) * follow(260)
        x = lerp(groundX, fightX, state.fightK)
        y = groundY
        if (encounter) {
          pose = blendPose(base, encounter.hero.pose, state.fightK)
          rot = encounter.hero.rot * state.fightK
          blade = lerpAngle(CARRY_ANGLE, encounter.hero.blade, state.fightK)
          trail = encounter.hero.trail * state.fightK
          heroDir = encounter.dir
        }
      }
      if (launch > 0) {
        x = lerp(x, finale.left + finale.width / 2, launch)
        y -= launch * Math.min(280, box.height * 0.8)
      }
    } else if (inHandoff) {
      scale = S
      const yBase = clamp(lerp(stack.bottom - 40, vh * 0.86, smooth(clamp((vh - stack.bottom) / vh))), 140 * scale, vh - 10)
      opacity = handoffK
      rot = 0
      heroDir = wallDir
      const m = wallMotion(wallX, smoothWallY(yBase), wallDir, scale, state.climbK, t, moving, (scroll % 43) / 43)
      x = m.x
      y = m.y
      pose = m.pose
      blade = m.blade
      wall = m.wall
    } else if (inPortrait) {
      opacity = smooth(clamp((vh * 0.91 - portrait.top) / (vh * 0.22)))
      if (stage.portrait) stage.portrait.style.opacity = String(1 - opacity)
      x = portrait.left + portrait.width * (0.5 + moving * Math.sin(scroll / 112) * 0.13)
      y = portrait.bottom - 29
      scale = clamp(portrait.height / 159, 0.7, 1.55)
      clip = `inset(${Math.max(0, portrait.top)}px ${Math.max(0, vw - portrait.right)}px ${Math.max(0, vh - portrait.bottom)}px ${Math.max(0, portrait.left)}px round 10px)`
    } else {
      const past = areas.findLast((entry) => entry.box.bottom <= 0)
      const next = areas.find((entry) => entry.box.top >= vh)
      const start = scroll + (past?.box.bottom ?? -vh)
      const end = scroll + (next ? next.box.top - vh : vh)
      const descent = clamp((scroll - start) / Math.max(1, end - start))
      scale = Math.min(S, gutter / 90)
      opacity = 1 - launch
      rot = 0
      heroDir = wallDir
      const m = wallMotion(wallX, smoothWallY(vh * lerp(0.49, 0.84, descent)), wallDir, scale, state.climbK, t, clamp(Math.abs(v) * 0.95), (scroll % 43) / 43)
      x = m.x
      y = m.y
      pose = m.pose
      blade = m.blade
      wall = m.wall
    }
    if (isWallMode && Math.abs(v) < 0.02) y += Math.sin(t / 420) * 1.5 * scale
    if (!inPortrait && stage.portrait) stage.portrait.style.removeProperty("opacity")

    // Mode switch: carry the old screen position as an offset that decays to zero, with a hop whose
    // length and height scale with the distance, so he leaps from one place to the next.
    if (modeChanged) {
      const from = state.pendingFrom
      state.pendingFrom = null
      if (from) {
        state.from = from
        state.off = { x: from.x - x, y: from.y - y, scale: from.scale - scale }
        state.transStart = t
        state.transDur = clamp(TRANS + Math.hypot(state.off.x, state.off.y) * 0.45, 380, 820)
      } else {
        state.from = null
      }
    }
    let k = 1
    if (state.from) {
      k = smooth(clamp((t - state.transStart) / state.transDur))
      if (k >= 1) {
        state.from = null
      } else {
        const from = state.from
        const dist = Math.hypot(state.off.x, state.off.y)
        x += state.off.x * (1 - k)
        y += state.off.y * (1 - k) - Math.sin(Math.PI * k) * Math.min(70, 18 + dist * 0.12) * scale
        scale += state.off.scale * (1 - k)
        pose = blendPose(from.pose, pose, k)
        blade = lerpAngle(from.blade, blade, k)
        rot = lerp(from.rot, rot, k)
        if (wall) wall = { ...wall, heat: wall.heat * k, appear: k }
        if (from.x !== x) heroDir = state.off.x > 0 ? -1 : 1
      }
    }

    if (Math.abs(x - state.x) > 0.4 && moving > 0.05) state.dir = x > state.x ? 1 : -1
    if (!activeArea && !inHandoff && !wall) heroDir = state.dir
    state.x = x
    if (!state.visible) state.fade = 0
    state.fade = Math.min(1, state.fade + dt / 220)
    state.visible = true

    const settled = Boolean(encounter || wall || (activeArea && age < 1150))
    const finalY = y - (settled ? 0 : Math.abs(Math.sin(scroll / 186)) * moving * 26 * k)
    state.last = { x, y: finalY, scale, pose, blade, rot }
    const frame: JourneyFrame = {
      x, y: finalY,
      scale, opacity, vw, vh, clip, wall,
      pose,
      rot,
      blade,
      trail,
      dir: heroDir,
      aura: settled ? 0 : (1 - moving * 0.8) * 0.8,
      speed: settled ? 0 : moving,
      encounter,
    }
    state.lastScene = frame
    setScene({ ...frame, opacity: opacity * state.fade })
  })

  if (!scene || reducedMotion) return null
  const { x, y, scale, opacity, vw, vh, clip, wall } = scene
  return (
    <div className="page-runner pointer-events-none fixed inset-0 z-30 overflow-hidden" style={{ clipPath: clip }} aria-hidden>
      {wall && <WallSlide {...wall} appear={(wall.appear ?? 1) * opacity} vw={vw} vh={vh} />}
      <div className="absolute" style={{ left: x - 90 * scale, top: y - 175 * scale, opacity }}>
        <JourneyFigure {...scene} size={180 * scale} leftEdge={x / scale} rightEdge={(vw - x) / scale} />
      </div>
    </div>
  )
}
