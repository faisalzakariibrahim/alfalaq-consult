import { Bot, Globe, ShieldCheck, Workflow, type LucideIcon } from 'lucide-react'

export const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/work', label: 'Work' },
  { href: '/#why', label: 'Why us' },
  { href: '/#process', label: 'Process' },
  { href: '/blog', label: 'Blog' },
  { href: '/#contact', label: 'Contact' },
]

export type Service = {
  icon: LucideIcon
  slug: string
  name: string
  lead: string
  who: string
  items: string[]
  note?: string
}

export const SERVICES: Service[] = [
  {
    icon: ShieldCheck,
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    lead: 'Find the gaps before someone else does. Hands-on assessments, testing and monitoring based on real security operations work.',
    who: 'For teams that need to know where they are exposed before an attacker does: founders handling customer data, startups heading into a SOC 2 or ISO 27001 process, or anyone who has never had a real security review.',
    items: ['Vulnerability and penetration testing', 'Security audits and risk assessments', 'Incident response planning', 'AI-assisted threat detection', 'Compliance support for SOC 2 and ISO 27001'],
  },
  {
    icon: Bot,
    slug: 'ai-development',
    name: 'AI development',
    lead: 'Custom AI that solves an actual business problem. Assistants, agents and full AI products, secured from the start.',
    who: 'For businesses with a concrete problem an AI tool could solve, not a science project. Teams that want an assistant, an agent, or a full product built and secured, with the code in their own hands.',
    items: ['Custom AI agents and assistants', 'Search and answers over your own documents', 'Claude and GPT integrations', 'Multi-model pipelines', 'Full AI SaaS builds'],
  },
  {
    icon: Workflow,
    slug: 'ai-automation',
    name: 'AI automation',
    lead: 'Stop doing the same task by hand every day. We map how work moves through your business and automate the slow parts.',
    who: 'For teams losing hours to repetitive manual work: copying data between tools, chasing updates, or running the same report every week.',
    items: ['End-to-end workflow automation', 'CRM, email and reporting pipelines', 'AI agents that make routine decisions', 'Custom API integrations', 'Zapier, Make.com and n8n builds'],
    note: 'Most requested',
  },
  {
    icon: Globe,
    slug: 'web-development',
    name: 'Web development',
    lead: 'Fast sites and web apps that turn visitors into customers. Mobile-first, quick to load, and hardened before launch.',
    who: 'For businesses that need a fast, secure site or web app that actually converts: a launch, a rebuild, or a product that has outgrown its current stack.',
    items: ['Website design and build', 'Full-stack web applications', 'E-commerce and SaaS platforms', 'Security hardening included', 'SEO and performance tuning'],
  },
]

export const WHY = [
  { title: 'Security comes first', body: 'Founded by a working cybersecurity analyst. Protection is part of the first sketch, not a patch at the end.' },
  { title: 'AI that holds up under attack', body: 'Every AI tool we ship is tested against prompt injection, data leaks and abuse before it goes live.' },
  { title: 'You own all of it', body: 'Source code, documentation and accounts sit in your name from day one. No lock-in.' },
  { title: 'You talk to the builder', body: 'No account managers in between. The person on your call is the person writing the code.' },
]

export const STEPS = [
  { title: 'Discovery', body: 'A free 30-minute call about your goals and what’s in the way.' },
  { title: 'Proposal', body: 'Scope, timeline and a fixed price in your inbox within 48 hours.' },
  { title: 'Build', body: 'Work starts, with a written update every week.' },
  { title: 'Review', body: 'You test everything. We fix and refine until it’s right.' },
  { title: 'Handoff', body: 'Code, docs, training and the keys. Support plans if you want them.' },
]

export const INCLUDES = [
  { title: 'A security review', body: 'Before launch, everything gets checked the way an attacker would check it.' },
  { title: 'Plain-English docs', body: 'How it works, how to run it, and what to do when something breaks.' },
  { title: 'Full ownership', body: 'Repos, hosting and API keys live in your accounts, not ours.' },
]

export const FAQ = [
  {
    q: 'How much does a project cost?',
    a: 'Every project is a fixed price, agreed before any work starts. After a free 30-minute call, you get a written proposal with scope, timeline and price within 48 hours.',
  },
  {
    q: 'How soon can you start?',
    a: 'Usually within a week or two of agreeing scope. The proposal gives you a real timeline, and work starts once you’re happy with it.',
  },
  {
    q: 'Do I own the code and the accounts?',
    a: 'Yes. Source code, documentation, hosting and API keys all live in your own accounts from day one. No lock-in, nothing held back.',
  },
  {
    q: 'Do you work with clients outside New Jersey?',
    a: 'Yes. The firm is run from Bayonne, NJ, and works with clients anywhere in the US, remotely.',
  },
  {
    q: 'Is security really included, or is it an add-on?',
    a: 'Included. Every build gets a review before launch, checked the way an attacker would check it. That’s the whole point of the firm.',
  },
  {
    q: 'What if I just need advice, not a full build?',
    a: 'That’s fine. Book the free call and we’ll talk it through. If a quick pointer solves it, you haven’t lost anything.',
  },
]

export const FACTS = [
  ['48 hours', 'from first call to a written proposal'],
  ['Fixed price', 'agreed before any work starts'],
  ['100% yours', 'code, accounts and docs'],
] as const
