export function portfolioGreeting(name: string) {
  return `Hi, I’m ${name}’s AI assistant. What would you like to build?`
}

export const PORTFOLIO_REDIRECT =
  "Ask me about Abuzar’s work or tell me what you need built. He can help with apps, WordPress, automation, and AI tools or voice agents."

export function isTutorialRequest(message: string, projectNames: string[]) {
  if (/\b(?:teach me|give me a tutorial|step[- ]by[- ]step guide|help me learn|show me how to|(?:write|generate|show me) (?:some |sample |example )?code)\b/i.test(message)) return true

  if (!/^\s*(?:(?:can you|could you|please)\s+)?(?:what(?:['’]s| is| are)|how (?:does|do i|to)|tell me about|explain|define)\s+/i.test(message)) return false

  const question = message.toLowerCase()
  const asksAboutPortfolio = /\b(?:abuzar|portfolio|pricing|quote|cost|rates|hire|contact|link|demo|start a project|book a call|(?:your|his) (?:work|stack|skills|experience|services|projects|availability))\b/.test(question)
    || projectNames.some((name) => question.includes(name.toLowerCase()))
  return !asksAboutPortfolio
}
