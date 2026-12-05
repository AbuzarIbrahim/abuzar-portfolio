"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { StandingHero } from "./Runner"

/**
 * Black & white portrait card. Photo lives at /public/portrait.png.
 * Until then it falls back to the line-art character standing in his aura.
 */
export default function Portrait({ className = "", style, alt, photo = true }: { className?: string; style?: CSSProperties; alt: string; photo?: boolean }) {
  const img = useRef<HTMLImageElement>(null)
  const [failed, setFailed] = useState(!photo)

  useEffect(() => {
    const el = img.current
    if (el && el.complete && el.naturalWidth === 0) setFailed(true)
  }, [])

  return (
    <div className={`relative overflow-hidden rounded-[10px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] ${photo ? "bg-[#e9e8e4]" : "border border-white/10 bg-transparent"} ${className}`} style={style}>
      {!photo ? (
        <div className="flex h-full w-full items-end justify-center bg-[radial-gradient(circle_at_50%_35%,rgba(224,25,43,0.22),rgba(10,10,10,0.55)_70%)] backdrop-blur-[2px]" style={{ ["--runner-line" as string]: "#f1f0ec" }}>
          <StandingHero className="h-[88%] w-full" aura={0.9} />
          <span className="sr-only">{alt}</span>
        </div>
      ) : !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={img}
          src="/portrait.png"
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[50%_14%] grayscale contrast-[1.08]"
          draggable={false}
        />
      ) : (
        <div className="flex h-full w-full items-end justify-center bg-[radial-gradient(circle_at_50%_30%,#ffffff,#d8d7d2)]" style={{ ["--runner-line" as string]: "#141414" }}>
          <StandingHero className="h-[88%] w-full" aura={0.9} />
          <span className="sr-only">{alt}</span>
        </div>
      )}
    </div>
  )
}
