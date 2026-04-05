# API Specification

## 1. Conventions

- Base URL: `/api/v1`
- Content-Type: `application/json`
- Time format: ISO 8601 UTC
- Standard response wrapper:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "traceId": "req-123"
}
```

## 2. Enums

### Status
- `NEW`
- `ASSIGNED`
- `IN_PROGRESS`
- `COMPLETED`

### Priority
- `LOW`
- `MEDIUM`
- `HIGH`
- `CRITICAL`
- `AUTO` (input only)

### Category (example)
- `NETWORK`
- `SERVER`
- `HARDWARE`
- `SOFTWARE`
- `FACILITIES`
- `SECURITY`
- `OTHER`
- `AUTO` (input only)

## 3. Endpoints

### 3.1 Create Request
`POST /requests`

Request:
```json
{
  "title": "Server down",
  "description": "Main exam server is not responding",
  "category": "AUTO",
  "priority": "AUTO",
  "location": "Lab 3",
  "timestamp": "2026-03-27T10:30:00Z",
  "reportedBy": "student.affairs"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "REQ-1001",
    "status": "NEW",
    "category": "SERVER",
    "priority": "CRITICAL",
    "summary": "Exam server outage in Lab 3",
    "slaDueAt": "2026-03-27T11:00:00Z",
    "createdAt": "2026-03-27T10:30:02Z"
  },
  "error": null,
  "traceId": "req-abc"
}
```

### 3.2 Get Requests
`GET /requests?status=NEW&priority=CRITICAL&category=SERVER&page=1&limit=20`

### 3.3 Update Status
`PUT /requests/{id}/status`

Request:
```json
{
  "status": "IN_PROGRESS",
  "note": "Restart procedure started",
  "updatedBy": "it.operator.1"
}
```

Rules:
- Allowed transitions only: `NEW -> ASSIGNED -> IN_PROGRESS -> COMPLETED`
- Reject invalid transitions with `409 Conflict`

### 3.4 Assign Request
`PUT /requests/{id}/assign`

Request:
```json
{
  "assignee": "it.team.alpha",
  "assignedBy": "supervisor.1"
}
```

Behavior:
- On first valid assignment, status can move from `NEW` to `ASSIGNED`

### 3.5 Dashboard
`GET /dashboard`

Response includes:
- open request count
- requests by status
- requests by priority
- critical open count
- SLA breached count
- average resolution time

### 3.6 AI Analyze
`POST /ai/analyze`

Request:
```json
{
  "title": "Server down",
  "description": "Main exam server is not responding",
  "location": "Lab 3"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "predictedCategory": "SERVER",
    "predictedPriority": "CRITICAL",
    "summary": "Exam server outage affecting active sessions",
    "suggestedActions": [
      "Notify IT incident channel immediately",
      "Failover or restart exam server",
      "Send user communication update"
    ],
    "confidence": 0.92
  },
  "error": null,
  "traceId": "req-ai-11"
}
```

### 3.7 AI Chat
`POST /ai/chat`

Request:
```json
{
  "message": "WiFi in library is down for 2 hours",
  "userId": "student.42",
  "sessionId": "chat-11"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "reply": "I can create this as a HIGH priority NETWORK request. Shall I proceed?",
    "structuredDraft": {
      "title": "Library WiFi outage",
      "category": "NETWORK",
      "priority": "HIGH",
      "location": "Library"
    }
  },
  "error": null,
  "traceId": "req-chat-77"
}
```

## 4. Error Model

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INVALID_STATE_TRANSITION",
    "message": "Cannot move from NEW directly to IN_PROGRESS",
    "details": {
      "from": "NEW",
      "to": "IN_PROGRESS"
    }
  },
  "traceId": "req-err-01"
}
```

## 5. Security Notes

- Use JWT auth for operator/admin endpoints
- Enforce RBAC for assignment and status updates
- Add rate limit on AI endpoints
- Log all mutation endpoints for auditing
