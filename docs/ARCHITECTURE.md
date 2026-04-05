# Architecture

## 1. Architecture Style

Recommended architecture is a modular monolith for hackathon speed, with clear service boundaries that can be split into microservices.

Logical components:
- Frontend UI (Web/Mobile)
- API Gateway / Backend API
- Request Service
- AI Service
- Agent Orchestrator
- Event and Alert Service
- SLA Monitor
- Notification Service
- Dashboard Service
- Data Store and Cache

## 2. High-Level Component Diagram

```mermaid
flowchart LR
    U[Users: Reporter / Operator / Admin] --> UI[Web or Mobile UI]
    UI --> API[API Gateway / Backend API]

    API --> RS[Request Service]
    API --> AIS[AI Service]
    API --> AG[Agent Orchestrator]
    API --> DS[Dashboard Service]

    RS --> DB[(PostgreSQL)]
    RS --> EV[Event Bus / Queue]

    AIS --> LLM[LLM Provider API]
    AIS --> KB[(Knowledge Base - Optional RAG)]

    AG --> AIS
    AG --> RS
    AG --> AL[Alert Service]

    EV --> AL
    EV --> SLA[SLA Monitor]
    SLA --> AL

    AL --> NS[Notification Service]
    NS --> CH[Email/SMS/Push Simulation]

    DS --> DB
    DS --> AL
```

## 3. Sequence Diagram for Request Intake and AI Triage

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend UI
    participant API as Backend API
    participant AI as AI Service
    participant REQ as Request Service
    participant EVT as Event Service
    participant ALT as Alert Service

    User->>UI: Submit request (category=AUTO, priority=AUTO)
    UI->>API: POST /requests
    API->>AI: POST /ai/analyze
    AI-->>API: category, priority, summary, suggestions
    API->>REQ: Create request (status=NEW)
    REQ-->>API: requestId + stored record
    API->>EVT: Publish RequestCreated event
    EVT->>ALT: Evaluate critical/SLA rules
    ALT-->>API: Alert generated if CRITICAL
    API-->>UI: Created response with AI fields
```

## 4. Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> ASSIGNED
    ASSIGNED --> IN_PROGRESS
    IN_PROGRESS --> COMPLETED

    NEW --> NEW: update metadata
    ASSIGNED --> ASSIGNED: reassign owner
    IN_PROGRESS --> IN_PROGRESS: work logs
    COMPLETED --> [*]
```

## 5. Deployment View

```mermaid
flowchart TB
    subgraph Client Layer
      BROWSER[Web Browser / Mobile App]
    end

    subgraph Cloud Runtime
      LB[Load Balancer]
      APP1[API Instance 1]
      APP2[API Instance 2]
      WORKER[Background Worker]
      REDIS[(Redis / Queue)]
      PG[(PostgreSQL)]
      OBS[Logs + Metrics]
    end

    subgraph External AI
      LLMAPI[OpenAI/Gemini API]
    end

    BROWSER --> LB
    LB --> APP1
    LB --> APP2
    APP1 --> PG
    APP2 --> PG
    APP1 --> REDIS
    APP2 --> REDIS
    WORKER --> REDIS
    WORKER --> PG
    APP1 --> LLMAPI
    APP2 --> LLMAPI
    APP1 --> OBS
    APP2 --> OBS
    WORKER --> OBS
```

## 6. Architecture Decisions

- Use asynchronous event handling for alerts and SLA checks.
- Keep request lifecycle transitions validated at API layer.
- Encapsulate AI logic behind an AI service adapter for provider switching.
- Use background worker for SLA and delayed escalation jobs.
- Store audit trail for all state changes.

## 7. Scalability Plan

- Step 1: Scale API horizontally behind load balancer.
- Step 2: Move Event, Alert, and AI modules into separate services.
- Step 3: Introduce message broker (Kafka/RabbitMQ) for high throughput.
- Step 4: Add vector database for production-grade RAG.
