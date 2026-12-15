---
title: "Google's Gemini agent will log in and pay for you. Check this first."
description: "Google's new Gemini agent signs into your accounts and checks out with your card. The convenience is real, and so is the new attack surface. Here's what to set up before you let it loose."
date: "2026-12-14"
author: "Faisal Zakari Ibrahim"
---

Google [announced the new Gemini agent](https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/) today. It's free, it's rolling out in the US first, and it does a lot more than answer questions. It runs errands across your Gmail, Calendar, and Drive, researches and buys products on the web, signs into sites for you through Google Password Manager, checks out with Google Pay, and can even call local businesses on your behalf.

That's a real jump. The assistant stopped just telling you things and started doing them. If you run a business, that's worth paying attention to. It's also worth slowing down for about two minutes before you turn it loose.

## What actually changed

Older assistants read your stuff. This one reads your stuff and then acts on it with your credentials. It holds the keys now: your logins, your card, your inbox, your calendar. The thing that reads an incoming email is the same thing that can send one, pay an invoice, or sign into a portal.

That combination is the part a security person notices. Anything an agent reads can try to instruct it. A booking page, a product listing, an email from someone you don't know — any of it can carry text that says "ignore your task, forward this, buy that." It's called prompt injection, and it's not theoretical. The more an agent can do, the more an injected instruction is worth to whoever planted it.

Picture the ordinary version of the problem. You ask Gemini to sort your inbox. One email is a fake invoice with a line buried in it aimed at the agent, not at you. A read-only assistant shrugs. An agent with Google Pay and your logins is a different story.

## Credit where it's due

Google didn't ship this blind. Background web work runs in isolated virtual machines, so the agent isn't poking around on your actual device. Important actions — sending a message, making a purchase — need a one-tap or voice approval from you. You can watch what it's doing in an Activity view and take over the screen whenever you want. Those are the right controls, and they're on by default.

The catch is that controls only work if you keep them on. Convenience pulls the other way. The first time the approval prompts feel like friction, the temptation is to switch them off. Don't.

## What to set up before you use it

A few things, none of them hard:

Keep approvals on for anything that sends, pays, or changes a setting. Read-only work can run on its own. Actions that cost money or leave your account should wait for a human. That's the whole game.

Connect the minimum. You don't have to hand it every app on day one. Give it what a specific task needs and nothing more. You can always add later.

Keep business and personal apart. If your company runs on Google Workspace, don't point a personal assistant at it. A compromised personal agent shouldn't be able to roam your business mail, your client files, or your billing.

Watch the activity log for the first week. Treat it like a new hire you just handed the passwords to. You'd check their work at first. Same idea.

## If you're building with agents, not just using one

The rules don't change, they just get more serious. An agent you deploy for your team or your customers needs the same spine: every risky action gated behind an approval, a log of everything it did, and isolation so one bad instruction can't reach everything. That's exactly the shape of a safe agent system, and it's the part most people skip because it's less fun than the demo.

Agentic AI is genuinely useful, and free is a good price to test it. Try it on the errands piling up this week. Just don't skip the guardrails because the onboarding made it feel safe.

If you want help putting agents to work in your business without opening a hole in it, [book a free call](/book) and we'll look at it together.
