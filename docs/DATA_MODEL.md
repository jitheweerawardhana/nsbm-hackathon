# Data Model

## 1. Overview

Primary persistence can be relational (PostgreSQL). This model supports request lifecycle tracking, alerts, assignment history, SLA monitoring, and analytics.

## 2. Entity Relationship Summary

- `requests` (main ticket record)
- `request_events` (audit trail and state changes)
- `assignments` (assignment and reassignment history)
- `alerts` (critical and SLA alerts)
- `sla_policies` (rules by category/priority)
- `ai_inferences` (model outputs and confidence)
- `chat_sessions` and `chat_messages` (for AI chat assistant)

## 3. Core Tables

## 3.1 requests

- `id` (PK, UUID)
- `request_code` (unique, human-readable, e.g. `REQ-1001`)
- `title` (varchar 160, required)
- `description` (text, required)
- `summary` (text, nullable)
- `category` (enum)
- `priority` (enum)
- `status` (enum, default `NEW`)
- `location` (varchar 160)
- `reported_by` (varchar 120)
- `assignee` (varchar 120, nullable)
- `sla_due_at` (timestamp)
- `first_response_at` (timestamp, nullable)
- `resolved_at` (timestamp, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

Indexes:
- `idx_requests_status`
- `idx_requests_priority`
- `idx_requests_category`
- `idx_requests_created_at`
- `idx_requests_sla_due_at`

## 3.2 request_events

- `id` (PK, UUID)
- `request_id` (FK -> requests.id)
- `event_type` (`CREATED`, `STATUS_CHANGED`, `ASSIGNED`, `COMMENTED`, `SLA_BREACHED`)
- `from_status` (enum, nullable)
- `to_status` (enum, nullable)
- `note` (text, nullable)
- `actor` (varchar 120)
- `event_at` (timestamp)
- `metadata_json` (jsonb)

## 3.3 assignments

- `id` (PK, UUID)
- `request_id` (FK -> requests.id)
- `assignee` (varchar 120)
- `assigned_by` (varchar 120)
- `assigned_at` (timestamp)
- `is_current` (boolean)

## 3.4 alerts

- `id` (PK, UUID)
- `request_id` (FK -> requests.id)
- `alert_type` (`CRITICAL_CREATED`, `SLA_BREACHED`, `AUTO_ESCALATED`)
- `severity` (`HIGH`, `CRITICAL`)
- `channel` (`IN_APP`, `EMAIL`, `SMS`, `WEBHOOK`)
- `message` (text)
- `is_acknowledged` (boolean)
- `acknowledged_by` (varchar 120, nullable)
- `created_at` (timestamp)

## 3.5 sla_policies

- `id` (PK, UUID)
- `category` (enum or `ANY`)
- `priority` (enum)
- `target_minutes` (int)
- `escalation_minutes` (int)
- `is_active` (boolean)

## 3.6 ai_inferences

- `id` (PK, UUID)
- `request_id` (FK -> requests.id)
- `model_name` (varchar 120)
- `predicted_category` (enum)
- `predicted_priority` (enum)
- `summary` (text)
- `suggested_actions_json` (jsonb)
- `confidence` (numeric 4,3)
- `latency_ms` (int)
- `created_at` (timestamp)

## 3.7 chat_sessions and chat_messages

`chat_sessions`
- `id` (PK, UUID)
- `user_id` (varchar 120)
- `created_at` (timestamp)
- `updated_at` (timestamp)

`chat_messages`
- `id` (PK, UUID)
- `session_id` (FK -> chat_sessions.id)
- `role` (`USER`, `ASSISTANT`, `SYSTEM`)
- `content` (text)
- `created_at` (timestamp)

## 4. Lifecycle Integrity Rules

- Default status on create: `NEW`
- Valid transitions only:
  - `NEW -> ASSIGNED`
  - `ASSIGNED -> IN_PROGRESS`
  - `IN_PROGRESS -> COMPLETED`
- Any invalid transition returns conflict and writes no event

## 5. Example SQL DDL (Condensed)

```sql
create table requests (
  id uuid primary key,
  request_code varchar(30) unique not null,
  title varchar(160) not null,
  description text not null,
  summary text,
  category varchar(30) not null,
  priority varchar(20) not null,
  status varchar(20) not null default 'NEW',
  location varchar(160),
  reported_by varchar(120),
  assignee varchar(120),
  sla_due_at timestamptz not null,
  first_response_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
```

## 6. Data Retention

- Requests and events: retain 1 year minimum
- Alerts: retain 6 months minimum
- Chat messages: retain 90 days unless policy requires longer
- PII minimization should be applied for user identifiers
