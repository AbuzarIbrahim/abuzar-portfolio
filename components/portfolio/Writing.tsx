import Link from "next/link"
import type { BlogPosts } from "@/types/data"
import { Reveal } from "./motion"

export default function Writing({ data }: { data: BlogPosts }) {
  const posts = data.posts.filter((p) => p.slug !== "privacy-policy")
  return (
    <section id="writing" className="px-5 py-28 sm:px-10 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex items-end justify-between gap-6">
          <Reveal>
            <h2 className="text-4xl font-medium tracking-tight sm:text-5xl">Writing.</h2>
          </Reveal>
          <Reveal delay={100} className="text-right text-xs leading-relaxed text-paper-dim">
            Notes from
            <br />
            the build log.
          </Reveal>
        </div>
        <ul className="border-t border-hair">
          {posts.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 70} className="border-b border-hair">
              <Link
                href={`/blog/${p.slug}`}
                className="group grid grid-cols-[64px_1fr_auto] items-baseline gap-4 py-5 transition-[padding] duration-500 hover:pl-3 sm:grid-cols-[110px_1fr_auto]"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-paper-faint">{p.date}</span>
                <span>
                  <span className="block text-base font-medium tracking-tight sm:text-xl">{p.title}</span>
                  <span className="mt-1 block max-w-xl text-xs text-paper-dim">{p.excerpt}</span>
                </span>
                <span className="text-xs text-paper-faint transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper">
                  {p.readTime} ↗
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
