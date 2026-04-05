# AI and Agentic Design

## 1. AI Features Implemented

Minimum recommended implementation for mandatory coverage:
- AI Category Classification
- AI Priority Prediction
- AI Summary Generation

These can be produced through one model call or a hybrid approach:
- Rule pre-processor for explicit keywords
- LLM fallback for context-heavy descriptions

## 2. GenAI / Agentic Feature Implemented

Recommended mandatory implementation:
- Agentic workflow that analyzes requests, decides urgency, triggers alerts, and suggests resolution actions.

Alternative or additional implementation:
- Chat assistant to convert natural language into structured requests.

## 3. AI Inference Pipeline

1. Input normalization (trim, sanitize, language handling)
2. Rule scoring for critical keywords (`down`, `exam`, `outage`, `security breach`)
3. Model call for:
   - predicted category
   - predicted priority
   - concise summary
   - suggested action steps
4. Confidence scoring and threshold check
5. Fallback behavior if model times out
6. Persist inference output for audit and analysis

## 4. Prompt Template (GenAI Assistant)

```text
You are an IT service triage assistant.
Return strict JSON with keys:
- predictedCategory
- predictedPriority
- summary
- suggestedActions (array)
- confidence (0 to 1)

Context:
Title: {title}
Description: {description}
Location: {location}

Rules:
- If exam operations are impacted, raise priority.
- If system unavailable, consider HIGH or CRITICAL.
- Keep summary <= 20 words.
- Suggested actions should be actionable and ordered.
```

## 5. Agentic Workflow Logic

### 5.1 Agent Steps
1. Analyze request content
2. Decide category and priority
3. If priority is `CRITICAL`, trigger immediate alert
4. Generate first-response action plan
5. Recommend assignee group
6. Emit agent decision event for audit

### 5.2 Pseudocode

```text
onRequestCreated(request):
  analysis = ai.analyze(request)
  update request.category, request.priority, request.summary

  if analysis.predictedPriority == CRITICAL:
    alerts.create(type=CRITICAL_CREATED)
    notifications.dispatch("incident-channel")

  actions = analysis.suggestedActions
  assignment = routeByCategory(analysis.predictedCategory)
  requests.assign(request.id, assignment)
  events.log("AGENT_TRIAGE_COMPLETED", metadata={analysis, assignment, actions})
```

## 6. SLA and Escalation Intelligence

- SLA due time is derived from `priority` and `category`
- Background scheduler checks overdue requests
- On breach:
  - create `SLA_BREACHED` alert
  - optionally auto-escalate assignee and severity
  - notify supervisor channel

## 7. Guardrails

- Strict JSON output parsing for LLM calls
- Timeout and retry with exponential backoff
- Fallback to deterministic templates if AI fails
- Human override always available for category/priority

## 8. Evaluation Metrics

- Classification accuracy by category and priority
- False negatives for critical detection
- AI response latency (p95)
- Suggestion acceptance rate by operators
- Chat-to-ticket completion rate

## 9. Future Enhancements

- RAG over incident runbooks and FAQs
- Multi-agent architecture (triage, assignment, comms)
- Feedback loop for model improvement
- Cost and latency optimization with model routing
