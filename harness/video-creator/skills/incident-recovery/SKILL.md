---
name: incident-recovery
description: Diagnose film-source, continuity, generation or tooling failures from retained evidence and plan a bounded revision without overwriting accepted work. Use when a film generation or check failed, a film source is missing or corrupt, or drift or a contradiction appears. Not for changing a procedure so a lesson sticks; use harness-improvement.
---

# Incident recovery

## Inputs

Failure report, affected asset/source IDs, current accepted parent, exact command/provider output and active authorization. Use [incident](../film-framework/templates/incident.md).

## Procedure

1. Preserve the failing original, prompt/settings, parent hashes and observed result. No new provider call, upload or spending is implied by a failed attempt.
2. Run relevant local diagnostics: the environment diagnostic (`node .archon/workflows/hornbook/film-tools.mjs`, which tells a missing program from one that does not start), the project's asset audit (its binding skill names the command; without one, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself)) and its integrity gate (`npm run verify`). Record exact failures and inherited baseline defects.
3. Find the earliest wrong transition or invalid input. Compare source authority, locks, before/after anchors, exact dialogue windows and prepared ellipses. Distinguish missing data, wrong prompt, provider drift, edit error and unsupported claims.
4. Reproduce the protected failure in a bounded local fixture where possible. Keep the actual failing artifact; do not replace it with a convenient synthetic story.
5. Plan the smallest repair with exact ownership, dependencies, retained parent, review criteria, cost/retry bound and stopping condition. Technical fixes stay with the responsible author; canon, creative changes or new spending need owner decision evidence.
6. Produce a new candidate revision; never overwrite the accepted parent or make generated drift canonical. Recheck the affected joins and downstream dependencies, then request independent review.
7. Record root cause only as supported by evidence. Append a proposed lesson and use `harness-improvement` when a demonstrated procedure defect needs a fix.

## Outputs and handover

Incident record, preserved evidence, bounded repair and exact retest result. If blocked, name the missing input/authorization and safe next action. Repeated paid retries or changing a guard to hide failure are not recovery.
