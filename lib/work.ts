export type Project = {
  slug: string
  name: string
  tagline: string
  category: string
  summary: string
  stack: string[]
  href: string
  linkLabel: string
  status?: string
  featured?: boolean
}

export const PROJECTS: Project[] = [
  {
    slug: 'muslimpromax',
    name: 'MuslimProMax',
    tagline: 'Pray on time. Scroll less.',
    category: 'iOS · AI',
    summary:
      'An iOS app that locks distracting apps during prayer windows and checks the prayer with on-device logic and Claude vision. It adds the one thing the whole app-lock category skips: a social Prayer Circle, so people keep each other accountable. Built on a bare Expo workflow with native Swift extensions for Apple’s Family Controls.',
    stack: ['Expo / React Native', 'Swift', 'Supabase', 'Claude'],
    href: 'https://github.com/faisalzakariibrahim/muslimpromax',
    linkLabel: 'View on GitHub',
    status: 'Early development',
    featured: true,
  },
  {
    slug: 'sentinel',
    name: 'Sentinel',
    tagline: 'A control plane for autonomous agents.',
    category: 'Security · AI ops',
    summary:
      'Runs AI agents on a schedule with the guardrails that make that safe: an approval queue, risk-scored tiers, a separate Judge step that verifies each result, budget limits, a full audit log, and a kill switch. Goals get broken into a task graph, and anything risky waits for a human before it runs.',
    stack: ['Next.js', 'Supabase', 'Vercel Cron'],
    href: 'https://github.com/faisalzakariibrahim/sentinel',
    linkLabel: 'View on GitHub',
    status: 'Early development',
  },
  {
    slug: 'interviewpilot',
    name: 'InterviewPilot',
    tagline: 'Practice the interview before it counts.',
    category: 'AI product',
    summary:
      'A mock interviewer that builds questions from your resume and the job posting, listens to your answers, asks a follow-up when one is thin, and scores each answer with Claude. A face-to-face mode adds a video interviewer, and it will rewrite your own answer in situation-action-result form without inventing facts.',
    stack: ['Next.js', 'Supabase', 'Claude', 'Nuance Labs'],
    href: 'https://github.com/faisalzakariibrahim/interviewpilot',
    linkLabel: 'View on GitHub',
    status: 'Early development',
  },
  {
    slug: 'scamshield-pro',
    name: 'ScamShield Pro',
    tagline: 'Spot the scam before you click.',
    category: 'Security',
    summary:
      'Paste a suspicious message, email, or link and get back a plain-language read on whether it is a scam and why. Built for people who are not security experts but get targeted anyway.',
    stack: ['React', 'Vite', 'Gemini'],
    href: 'https://github.com/faisalzakariibrahim/scamshield-pro',
    linkLabel: 'View on GitHub',
    status: 'Early development',
  },
  {
    slug: 'payveriq',
    name: 'Payveriq',
    tagline: 'Check your paycheck is right.',
    category: 'Fintech · Web',
    summary:
      'Independent paycheck verification for US employees: compare what you expected to earn against what your payslip and bank deposit actually show. Handles hourly, overtime, minimum-wage, and NY tipped-hospitality rules, with everything kept on your own device.',
    stack: ['Next.js', 'Supabase', 'Vercel'],
    href: 'https://payveriq-1bh7.vercel.app',
    linkLabel: 'Visit site',
    status: 'Early development',
  },
]
