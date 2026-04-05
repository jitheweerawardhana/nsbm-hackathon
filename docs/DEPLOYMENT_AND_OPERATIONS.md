# Deployment and Operations

## 1. Target Environments

- Local development
- Staging demo environment
- Production-like cloud runtime (optional hackathon bonus)

## 2. Recommended Stack

- Frontend: React or Next.js
- Backend API: Node.js (Express/Nest) or Python (FastAPI)
- Database: PostgreSQL
- Queue/Cache: Redis
- AI Provider: OpenAI or Gemini
- Hosting: Render/AWS/Firebase as available

## 3. Environment Variables

```env
APP_ENV=development
PORT=8080
DATABASE_URL=postgres://...
REDIS_URL=redis://...
JWT_SECRET=change-me
AI_PROVIDER=openai
AI_API_KEY=...
AI_MODEL=gpt-4o-mini
SLA_CRITICAL_MINUTES=30
SLA_HIGH_MINUTES=120
SLA_MEDIUM_MINUTES=480
SLA_LOW_MINUTES=1440
```

## 4. Runtime Components

- API Service: handles HTTP endpoints
- Worker Service: processes queue jobs (alerts, SLA checks)
- Scheduler: periodic SLA breach checks
- Optional WebSocket service: real-time updates

## 5. Observability

- Structured logs with `traceId`
- Metrics:
  - request throughput
  - AI latency and error rate
  - alert volume by type
  - SLA compliance ratio
- Health checks:
  - `/health/live`
  - `/health/ready`

## 6. Security and Compliance

- Store API keys in secret manager
- Enforce HTTPS in deployed environments
- Validate and sanitize all input
- Keep immutable audit trail for changes
- Apply rate limiting on AI endpoints

## 7. Reliability Practices

- Retry transient AI and queue failures
- Dead-letter queue for failed jobs
- Idempotent handlers for event processing
- Circuit breaker around external AI calls

## 8. Deployment Strategy

- Single container for API in earliest stage
- Separate worker container when background jobs are added
- Blue/green or rolling update when possible

## 9. Operational Runbook (Condensed)

1. Check dashboard and alert panel
2. Verify queue lag and worker health
3. Confirm AI provider availability
4. Restart failed worker or scale replicas
5. Switch AI to fallback mode if provider is unstable
