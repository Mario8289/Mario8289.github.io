---
title: "agent-ant"
description: "AI that does the boring admin for sole traders, starting with turning a missed call into a booked job. My dad, a carpenter, is the guinea pig."
status: active
repoUrl: "https://github.com/Mario8289/agent-ant"
url: ""
order: 2
draft: false
---

A side project to sharpen my agent skills while getting AI to do the boring stuff for small
businesses.

## First product: missed call to booked job

Tradespeople miss calls because they're up a ladder. When that happens:

1. The caller gets a text straight away.
2. Their reply is turned into a structured job record by an AI agent.
3. The tradesperson approves or edits it before anything is booked.

My dad, a carpenter, is the guinea pig.

## Under the hood

Python monorepo: a FastAPI service handling Twilio webhooks and an approval dashboard, a LangGraph
agent with versioned prompts, Postgres with Alembic migrations, and evaluation suites run against
golden sets so prompt changes are measured, not guessed.

## Status

The MVP is built but not live yet.
