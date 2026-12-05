"use client"

import { useEffect, useRef, useState } from "react"
import Portrait from "./Portrait"
import { clamp, useFrame } from "./motion"

// deterministic pseudo-random so server and client markup match
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  // round so tiny float differences between Node and the browser can't break hydration
  return Math.round((x - Math.floor(x)) * 1000) / 1000
}

function Kinetic({ text, offset }: { text: string; offset: number }) {
  return (
    <>
      {text.split("").map((ch, j) => {
        const i = j + offset
        const tx = (rand(i, 1) - 0.5) * 240
        const ty = (rand(i, 2) - 0.5) * 260
        const rx = (rand(i, 3) - 0.5) * 220
        const ry = (rand(i, 4) - 0.5) * 220
        const rz = (rand(i, 5) - 0.5) * 90
        return (
          <span
            key={j}
            className="kinetic-letter"
            style={{
              transform: `translate3d(${tx}px, ${ty}px, -300px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
              transitionDelay: `${180 + i * 45}ms`,
            }}
          >
            {ch}
          </span>
        )
      })}
    </>
  )
}

export default function Intro({ line1, line2, tag }: { line1: string; line2: string; tag: string }) {
  const [on, setOn] = useState(false)
  const titleRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setOn(true), 120)
    return () => clearTimeout(t)
  }, [])

  useFrame((f) => {
    const q = clamp(f.y / f.vh)
    if (titleRef.current) {
      titleRef.current.style.transform = `translate3d(0, ${-q * 18}vh, 0)`
      titleRef.current.style.opacity = String(1 - q * 1.1)
    }
    if (metaRef.current) metaRef.current.style.transform = `translate3d(0, ${-q * 30}vh, 0)`
    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(-50%, ${-q * 22}vh, 0) rotateY(${q * 82}deg) scale(${1 - q * 0.08})`
      cardRef.current.style.opacity = String(1 - clamp((q - 0.75) * 4))
    }
  })

  return (
    <section id="top" className="relative h-[100svh] overflow-hidden" style={{ perspective: "1200px" }}>
      <div
        ref={titleRef}
        className={`absolute inset-x-0 top-[22%] flex flex-col items-center will-change-transform ${on ? "kinetic-on" : ""}`}
        style={{ perspective: "900px" }}
      >
        <h1 className="font-display select-none text-[clamp(3.4rem,13vw,11.5rem)] font-extrabold uppercase leading-[0.84] tracking-[-0.02em] text-paper">
          <span className="sr-only">
            {line1} {line2}
          </span>
          <span aria-hidden className="block">
            <span className="mr-[0.08em] inline-block align-[0.18em] text-[0.42em] font-light text-lime-text">
              <Kinetic text="<" offset={0} />
            </span>
            <Kinetic text={line1} offset={1} />
          </span>
          <span aria-hidden className="block pl-[0.35em]">
            <Kinetic text={line2} offset={line1.length + 1} />
            <span className="ml-[0.08em] inline-block align-[0.08em] text-[0.42em] font-light text-lime-text">
              <Kinetic text="/>" offset={line1.length + line2.length + 1} />
            </span>
          </span>
        </h1>
      </div>

      <div
        ref={metaRef}
        className={`absolute inset-x-0 bottom-[16%] flex items-end justify-between px-5 transition-opacity duration-1000 sm:px-10 md:px-16 ${
          on ? "opacity-100" : "opacity-0"
        }`}
        style={{ transitionDelay: "900ms" }}
      >
        <span className="text-2xl font-medium tracking-tight sm:text-4xl">©2026</span>
        <span className="max-w-[45%] text-right font-mono text-[10px] uppercase tracking-wider text-paper-dim sm:text-xs">{`{{ ${tag} }}`}</span>
      </div>

      <div
        ref={cardRef}
        className="absolute left-1/2 top-[66%] w-[clamp(140px,17vw,240px)] will-change-transform"
        style={{ transform: "translate3d(-50%,0,0)", transformStyle: "preserve-3d" }}
      >
        <div className={`transition-all duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] ${on ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"}`} style={{ transitionDelay: "500ms" }}>
          <Portrait alt="Portrait of Abuzar" className="aspect-[3/4] w-full" />
        </div>
      </div>
    </section>
  )
}
