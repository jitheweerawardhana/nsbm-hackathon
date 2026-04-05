# Demo Runbook (5-7 Minutes)

## 1. Demo Objective

Demonstrate mandatory functional, AI, and GenAI/Agentic requirements clearly and quickly.

## 2. Demo Setup

- Seed a few existing requests in mixed states
- Keep one request near SLA breach threshold
- Prepare one high-impact incident prompt

## 3. Suggested Live Script

1. Open dashboard and show current operational view.
2. Create a new request with `category=AUTO` and `priority=AUTO`.
3. Show AI outputs:
   - predicted category
   - predicted priority
   - generated summary
   - suggested actions
4. Highlight automatic `CRITICAL` alert generation (if triggered).
5. Assign request to an operator and move through lifecycle:
   - `NEW -> ASSIGNED -> IN_PROGRESS -> COMPLETED`
6. Trigger or show SLA breach scenario and resulting alert/escalation.
7. Use AI chat assistant:
   - user describes issue
   - system returns structured draft request
8. Return to dashboard to show updated metrics.

## 4. Talking Points for Judges

- AI approach: rule + model hybrid improves reliability
- Agentic logic: analyze, decide, alert, suggest, and route
- Architecture: modular services with cloud-ready deployment
- Operational value: faster triage, lower SLA breaches, clearer accountability

## 5. Backup Plan

If live AI API fails:
- Switch to fallback deterministic model mode
- Continue demo using stored or simulated AI outputs
- Explain resilience strategy and failover design

## 6. What To Emphasize

- Mandatory requirements all covered
- Real-world operational workflow
- Explainability and auditability
- Clear path from hackathon MVP to production-scale system
