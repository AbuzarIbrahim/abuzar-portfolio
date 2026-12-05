"use client"

import { Aura, Figure, Greatsword, handOf, swordGuardAt, type Pose } from "./Runner"
import { EncounterEffects, OpponentWave, type StackEncounterFrame } from "./StackEncounter"

export type JourneyPose = {
  pose: Pose
  rot: number
  blade: number
  trail: number
  dir: number
  aura: number
  speed: number
  encounter?: StackEncounterFrame
}

export default function JourneyFigure({
  pose, rot, blade, trail, dir, aura, speed, encounter, size, leftEdge, rightEdge,
}: JourneyPose & { size: number; leftEdge: number; rightEdge: number }) {
  const guard = swordGuardAt(handOf(pose, 1), blade)
  const rage = encounter ? encounter.hero.trail * 0.7 : 0
  return (
    <svg viewBox="-90 -175 180 180" width={size} height={size} overflow="visible" aria-hidden>
      {encounter && <OpponentWave frame={encounter} leftEdge={leftEdge} rightEdge={rightEdge} />}
      <g transform={`translate(${encounter?.heroX ?? 0} ${encounter?.heroY ?? 0}) scale(${encounter ? encounter.dir : dir} 1)`}>
        <g opacity={speed * 0.7} stroke="var(--runner-line)" strokeLinecap="round">
          <line x1={-26} y1={-70} x2={-70 - speed * 30} y2={-70} strokeWidth={1.5} />
          <line x1={-30} y1={-48} x2={-86 - speed * 30} y2={-48} strokeWidth={1.2} />
          <line x1={-24} y1={-26} x2={-60 - speed * 20} y2={-26} strokeWidth={1} />
        </g>
        <Aura on={Math.max(aura, rage)} />
        <g transform={`rotate(${rot} 0 -52)`}>
          {trail > 0.01 && (
            <g transform={`translate(${guard[0]} ${guard[1]}) rotate(${blade})`} opacity={trail}>
              <path
                d={encounter ? "M9 -8 Q74 -76 144 -7 Q79 -46 9 -8 Z" : "M25 -5 Q69 -45 113 -3 Q63 -24 25 -5 Z"}
                fill="#E0192B"
                opacity={0.68}
              />
              {encounter && <path d="M28 -15 Q86 -55 137 -10" fill="none" stroke="#ffe5dc" strokeWidth="1.5" strokeLinecap="round" />}
            </g>
          )}
          <Greatsword at={guard} angle={blade} glow={trail * 0.8} />
          <g style={rage > 0.01 ? { filter: `drop-shadow(0 0 ${1 + 5 * rage}px rgba(255, 52, 78, ${rage * 0.85}))` } : undefined}>
            <Figure pose={pose} rage={rage} />
          </g>
        </g>
      </g>
      {encounter && <EncounterEffects frame={encounter} />}
    </svg>
  )
}
