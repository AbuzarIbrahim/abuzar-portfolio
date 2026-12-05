"use client"

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react"

/* ------------------------------------------------------------------ */
/* One shared animation-frame loop that reports scroll position,       */
/* smoothed velocity and time to every subscriber.                     */
/* ------------------------------------------------------------------ */

export type Frame = { y: number; v: number; t: number; dt: number; vh: number; vw: number }
type Sub = (f: Frame) => void

const subs = new Set<Sub>()
let raf = 0
let lastY = 0
let lastT = 0
let vel = 0

function loop(t: number) {
  const y = window.scrollY
  const dt = Math.min(64, t - (lastT || t)) || 16
  const instant = (y - lastY) / dt // px per ms
  vel += (instant - vel) * 0.18
  lastY = y
  lastT = t
  const frame: Frame = { y, v: vel, t, dt, vh: window.innerHeight, vw: window.innerWidth }
  subs.forEach((s) => s(frame))
  raf = requestAnimationFrame(loop)
}

export function useFrame(cb: Sub) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => {
    const s: Sub = (f) => ref.current(f)
    subs.add(s)
    if (!raf) {
      lastY = window.scrollY
      raf = requestAnimationFrame(loop)
    }
    return () => {
      subs.delete(s)
      if (subs.size === 0 && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
  }, [])
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => 1 - Math.pow(1 - t, 3)

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(m.matches)
    const on = () => setReduced(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  return reduced
}

export function useInView<T extends Element>(options: IntersectionObserverInit = { threshold: 0.2 }, once = true) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true)
        if (once) io.disconnect()
      } else if (!once) setInView(false)
    }, options)
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return [ref, inView] as const
}

/** Fades/blurs children up when they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
  style,
}: {
  children: ReactNode
  delay?: number
  as?: ElementType
  className?: string
  style?: CSSProperties
}) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.15, rootMargin: "0px 0px -8% 0px" })
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ ...style, ["--d" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

/** Progress (0..1) of an element travelling through the viewport, written to a CSS var and callback. */
export function useElementProgress<T extends HTMLElement>(
  cb: (p: number, f: Frame, el: T) => void,
  { start = 1, end = 0 }: { start?: number; end?: number } = {},
) {
  const ref = useRef<T | null>(null)
  useFrame((f) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    // p = 0 when element top is at `start * vh`, 1 when element top reaches `end * vh`
    const p = clamp((start * f.vh - r.top) / ((start - end) * f.vh || 1))
    cb(p, f, el)
  })
  return ref
}
