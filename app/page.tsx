import SiteNav from "@/components/portfolio/SiteNav"
import Intro from "@/components/portfolio/Intro"
import Hero from "@/components/portfolio/Hero"
import StackRunner from "@/components/portfolio/StackRunner"
import TechStack, { type StackColumn } from "@/components/portfolio/TechStack"
import Projects from "@/components/portfolio/Projects"
import Experience, { type TimelineItem } from "@/components/portfolio/Experience"
import Writing from "@/components/portfolio/Writing"
import LetsTalk from "@/components/portfolio/LetsTalk"
import Footer from "@/components/portfolio/Footer"
import AskAI from "@/components/portfolio/AskAI"
import RunnerJourney from "@/components/portfolio/RunnerJourney"

import info from "@/data/personal-info.json"
import work from "@/data/work-experience.json"
import projects from "@/data/projects.json"
import posts from "@/data/blog-posts.json"

const s = info.technicalSkills as Record<string, string[]>

const columns: StackColumn[] = [
  {
    title: "Backend, Data & Real-time",
    note: "APIs, auth, multi-tenant data and live events.",
    items: [...s["Languages & Backend"], ...s["Databases & ORM"], ...s["APIs, Auth & Real-time"]],
    core: ["TypeScript", "NestJS", "Node.js", "PostgreSQL", "Redis", "WebSockets", "RBAC"],
  },
  {
    title: "AI, Voice & Automation",
    note: "LLM features, voice agents and n8n workflows.",
    items: [...s["AI & Automation"], ...s["Voice AI"], "WordPress"],
    core: ["OpenAI", "Google Gemini", "n8n", "Twilio", "AI Agents"],
  },
  {
    title: "Frontend, Mobile & DevOps",
    note: "Web and mobile interfaces, pipelines, servers and payments.",
    items: [...s["Frontend"], ...s["Mobile Apps"], ...s["DevOps & Deployment"], ...s["Cloud & Infrastructure"], ...s["Payments & Tools"]],
    core: ["Next.js", "React Native", "Docker", "AWS EC2", "Razorpay"],
  },
]

const timeline: TimelineItem[] = [
  {
    badge: "Current role",
    period: info.current.period,
    title: info.current.role,
    org: info.current.company,
    meta: info.current.location,
    text: "Backend architecture, REST APIs, real-time features, LLM integrations, AI voice agents, payments, and deployments.",
  },
  {
    badge: "Freelance",
    period: "Ongoing",
    title: "Freelance Developer",
    org: "Independent · end-to-end projects",
    text: "I scope, build, deploy, and support client projects, including React Native mobile apps.",
  },
  {
    period: "Aug 2024",
    title: "SWAMLCS 24 Workshop",
    org: "Applications of Mathematics and Logic in Computer Science",
    text: "Student workshop participant.",
  },
  {
    period: work.experiences[1].year,
    title: work.experiences[1].role,
    org: work.experiences[1].company,
    text: work.experiences[1].description,
  },
  ...info.education.map((education, index) => ({
    badge: index === 0 ? "Foundations" : undefined,
    period: education.period,
    title: education.degree,
    org: education.institution,
  })),
]

function JourneyArena() {
  return (
    <div data-journey-arena aria-hidden className="relative h-[clamp(305px,48svh,480px)] overflow-hidden motion-reduce:hidden">
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(ellipse_at_50%_100%,rgba(224,25,43,0.1),transparent_65%)]" />
      <div className="absolute inset-x-[10%] bottom-[10%] h-px bg-gradient-to-r from-transparent via-hair to-transparent" />
    </div>
  )
}

export default function Home() {
  const github = info.social.find((x) => x.name === "GitHub")?.url
  const fullName = "Mohd Abuzar Ibrahim"

  return (
    <div className="grain">
      <SiteNav name={info.name.first} resume={info.resume?.url} />
      <main className="relative z-10 bg-background">
        <Intro line1="Software" line2="Engineer" tag="/BACKEND & AI AUTOMATION" />
        <Hero data={info} />
        <JourneyArena />
        <StackRunner />
        <JourneyArena />
        <TechStack columns={columns} />
        <Projects data={projects} github={github} />
        <JourneyArena />
        <Experience items={timeline} />
        <Writing data={posts} />
        <JourneyArena />
        <LetsTalk data={info} />
        <JourneyArena />
      </main>
      <Footer first={info.name.first} full={fullName} title={info.title} email={info.contact.email} />
      <RunnerJourney />
      <AskAI info={info} projects={projects} work={work} />
    </div>
  )
}
