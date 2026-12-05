"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { Moon, MoreHorizontal, Sun, X } from "lucide-react"
import { clamp, lerp, useFrame } from "./motion"

const LINKS = [
  ["About", "#about"],
  ["Stack Run", "#stack-run"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Writing", "#writing"],
  ["Contact", "#contact"],
] as const

export default function SiteNav({ name, resume }: { name: string; resume?: string }) {
  const nameRef = useRef<HTMLSpanElement>(null)
  const angle = useRef(0)
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  // the name spins with scroll velocity and springs back
  useFrame((f) => {
    const target = clamp(f.v * 55, -95, 95)
    angle.current = lerp(angle.current, target, 0.12)
    if (nameRef.current) nameRef.current.style.transform = `rotate(${angle.current.toFixed(2)}deg)`
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("mousedown", onClick)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("mousedown", onClick)
    }
  }, [open])

  const dark = mounted ? resolvedTheme !== "light" : true

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4" ref={menuRef}>
      <nav className="relative flex items-center gap-1 rounded-xl border border-hair bg-ink-2/75 p-1 shadow-lg backdrop-blur-md">
        <a
          href="#top"
          className="flex h-8 w-28 items-center gap-2 rounded-lg bg-ink px-3 text-sm font-semibold text-paper sm:w-36"
          aria-label={`${name} — back to top`}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-lime shadow-[0_0_8px_#e0192b]" aria-hidden />
          <span ref={nameRef} className="inline-block origin-center will-change-transform">
            {name}
          </span>
        </a>
        <button
          onClick={() => setTheme(dark ? "light" : "dark")}
          className="grid h-8 w-8 place-items-center rounded-lg text-paper-dim transition hover:text-paper"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
        <button
          onClick={() => setOpen((o) => !o)}
          className="grid h-8 w-9 place-items-center rounded-lg bg-lime text-on-lime transition active:scale-95"
          aria-expanded={open}
          aria-label="Open menu"
        >
          {open ? <X className="h-4 w-4" /> : <MoreHorizontal className="h-4 w-4" />}
        </button>

        <div
          className={`absolute right-0 top-[calc(100%+8px)] w-60 origin-top-right rounded-xl border border-hair bg-ink-2/95 p-2 shadow-2xl backdrop-blur-md transition duration-300 ${
            open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
          }`}
        >
          {LINKS.map(([label, href], i) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="group flex items-center justify-between rounded-lg px-3 py-2 text-sm text-paper-dim transition hover:bg-chip hover:text-paper"
              style={{ transitionDelay: open ? `${i * 25}ms` : "0ms" }}
            >
              <span>{label}</span>
              <span className="font-mono text-[10px] opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                {String(i + 1).padStart(2, "0")}
              </span>
            </a>
          ))}
          {resume && (
            <a
              href={resume}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center justify-between rounded-lg bg-lime px-3 py-2 text-sm font-medium text-on-lime"
            >
              Resume <span>↗</span>
            </a>
          )}
        </div>
      </nav>
    </div>
  )
}
