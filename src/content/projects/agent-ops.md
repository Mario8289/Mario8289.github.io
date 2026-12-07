---
title: "agent-ops"
description: "A control panel for running lots of coding agents at once: a live inbox showing which sessions need me, costs, limits and notifications."
status: active
repoUrl: "https://github.com/Mario8289/agent-ops"
url: ""
order: 3
draft: false
---

Part of my never-ending quest to tune my AI setup and actually get the productivity gains we were all
promised.

When you've got several coding agents running across different projects, the hard part isn't the
agents, it's knowing which one is stuck waiting for you. agent-ops puts them all in one place.

## What it does

- **Agent inbox:** one row per session, worst first, with status, age, tokens, cost, model, git and
  CI state.
- **Limits:** subscription usage meters that go yellow, then red, before you hit a cap.
- **Notifications:** desktop and phone alerts when a session needs input or finishes.
- **Shell helpers:** open, switch, archive and delete sessions from any terminal.

It runs in a Zellij layout and works with both OpenCode and Claude Code side by side.
