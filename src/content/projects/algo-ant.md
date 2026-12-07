---
title: "algo-ant"
description: "A personal strategy factory: trading ideas go from spec to backtest, paper and live, with pass/fail rules written before every test."
status: active
repoUrl: ""
url: ""
order: 1
draft: false
---

My attempt at making some pennies with Python, and at an honest answer to "does this actually beat
a Vanguard All-World tracker?"

## The problem

I'd written a handful of BTC strategies (mean reversion, multi-timeframe momentum, grid), and their
backtests couldn't be trusted: no fees or slippage, wall-clock time instead of simulated time,
different parameters between backtest and live, and the wrong benchmark. Worse, with no record of
what I'd tried, a strategy that looked good might just be the luckiest of many attempts.

## The approach

- Every idea becomes a **card**: a source-cited spec with pass/fail gates written _before_ testing.
- A cheap **screen** kills bad ideas in hours, with costs included and realistic baselines.
- Survivors move through **validation, paper and a small-money pilot** to live, with monitoring and
  demotion rules decided in advance.
- Promotion between stages is a config change, never a code rewrite.
- Every trial is counted, so I can't fool myself.

The repo is private for now. Updates will land here.
