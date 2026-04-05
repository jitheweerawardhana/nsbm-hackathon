# NSBM Hackathon 2026 - AI-Powered Smart Service Request Platform

This repository contains the full system documentation and architecture for a real-world, AI-powered service request platform with GenAI and agentic capabilities.

## Documentation Index

- Project documentation: `docs/SYSTEM_DOCUMENTATION.md`
- Architecture and diagrams: `docs/ARCHITECTURE.md`
- API specification: `docs/API_SPECIFICATION.md`
- Data model and schema: `docs/DATA_MODEL.md`
- AI and agentic design: `docs/AI_AGENTIC_DESIGN.md`
- Deployment and operations: `docs/DEPLOYMENT_AND_OPERATIONS.md`
- Demo runbook (5-7 min): `docs/DEMO_RUNBOOK.md`

## Scope Covered

- Service request creation and tracking
- Lifecycle management (`NEW -> ASSIGNED -> IN_PROGRESS -> COMPLETED`)
- Event and alerting system (`CRITICAL` and SLA breach)
- Mandatory AI feature(s)
- Mandatory GenAI or agentic feature(s)
- Suggested modern architecture (cloud-ready, microservice-friendly)

## How To Use These Docs

1. Read `docs/SYSTEM_DOCUMENTATION.md` for end-to-end understanding.
2. Use `docs/ARCHITECTURE.md` and its Mermaid diagrams in your presentation.
3. Implement APIs according to `docs/API_SPECIFICATION.md`.
4. Implement data structures from `docs/DATA_MODEL.md`.
5. Implement AI and workflow from `docs/AI_AGENTIC_DESIGN.md`.
6. Follow `docs/DEMO_RUNBOOK.md` for final judging demo flow.

## Implemented System Layers

- Backend API: `apps/api`
- Frontend Web: `apps/web`
- Mobile App (Expo): `apps/mobile`
- Shared Types: `packages/shared`

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Start backend API:

```bash
npm run dev:api
```

3. Start web frontend (new terminal):

```bash
npm run dev:web
```

4. Start mobile app (new terminal):

```bash
npm run dev:mobile
```

## API URL

- Default API base URL: `http://localhost:8080/api/v1`
- Web app is preconfigured for this URL.
- For physical mobile devices, replace `localhost` in `apps/mobile/App.tsx` with your machine LAN IP.

## Validation Commands

```bash
npm run typecheck
npm run build
```
