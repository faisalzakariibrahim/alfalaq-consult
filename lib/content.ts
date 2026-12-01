import { Bot, Globe, ShieldCheck, Workflow, type LucideIcon } from 'lucide-react'

export const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/#why', label: 'Why us' },
  { href: '/#process', label: 'Process' },
  { href: '/#contact', label: 'Contact' },
]

export const SERVICES: { icon: LucideIcon; name: string; lead: string; items: string[]; note?: string }[] = [
  {
    icon: ShieldCheck,
    name: 'Cybersecurity',
    lead: 'Find the gaps before someone else does. Hands-on assessments, testing and monitoring based on real security operations work.',
    items: ['Vulnerability and penetration testing', 'Security audits and risk assessments', 'Incident response planning', 'AI-assisted threat detection', 'Compliance support for SOC 2 and ISO 27001'],
  },
  {
    icon: Bot,
    name: 'AI development',
    lead: 'Custom AI that solves an actual business problem. Assistants, agents and full AI products, secured from the start.',
    items: ['Custom AI agents and assistants', 'Search and answers over your own documents', 'Claude and GPT integrations', 'Multi-model pipelines', 'Full AI SaaS builds'],
  },
  {
    icon: Workflow,
    name: 'AI automation',
    lead: 'Stop doing the same task by hand every day. We map how work moves through your business and automate the slow parts.',
    items: ['End-to-end workflow automation', 'CRM, email and reporting pipelines', 'AI agents that make routine decisions', 'Custom API integrations', 'Zapier, Make.com and n8n builds'],
    note: 'Most requested',
  },
  {
    icon: Globe,
    name: 'Web development',
    lead: 'Fast sites and web apps that turn visitors into customers. Mobile-first, quick to load, and hardened before launch.',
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

export const FACTS = [
  ['48 hours', 'from first call to a written proposal'],
  ['Fixed price', 'agreed before any work starts'],
  ['100% yours', 'code, accounts and docs'],
] as const
