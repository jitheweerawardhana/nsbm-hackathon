import { customAlphabet } from "nanoid";
import type { DashboardData, Priority, RequestStatus, ServiceRequest, ServiceRequestInput } from "@nsbm/shared";
import { analyzeRequest } from "./ai.js";
import { statusTransitions, type Alert, type RequestStore } from "./types.js";

const reqCode = customAlphabet("0123456789", 4);
const idCode = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 12);

const SLA_MAP: Record<Exclude<Priority, "AUTO">, number> = {
  LOW: Number(process.env.SLA_LOW_MINUTES ?? 1440),
  MEDIUM: Number(process.env.SLA_MEDIUM_MINUTES ?? 480),
  HIGH: Number(process.env.SLA_HIGH_MINUTES ?? 120),
  CRITICAL: Number(process.env.SLA_CRITICAL_MINUTES ?? 30)
};

export const store: RequestStore = {
  requests: [],
  alerts: []
};

function nowIso() {
  return new Date().toISOString();
}

function addAlert(alert: Omit<Alert, "id" | "createdAt" | "acknowledged">) {
  store.alerts.unshift({
    ...alert,
    id: `ALT-${idCode()}`,
    createdAt: nowIso(),
    acknowledged: false
  });
}

export function createRequest(input: ServiceRequestInput): ServiceRequest {
  const ai = analyzeRequest({
    title: input.title,
    description: input.description,
    location: input.location
  });

  const resolvedCategory = input.category === "AUTO" ? ai.predictedCategory : input.category;
  const resolvedPriority = input.priority === "AUTO" ? ai.predictedPriority : input.priority;

  const createdAt = nowIso();
  const slaDueAt = new Date(Date.now() + SLA_MAP[resolvedPriority] * 60000).toISOString();

  const request: ServiceRequest = {
    id: `req_${idCode()}`,
    requestCode: `REQ-${reqCode()}`,
    title: input.title,
    description: input.description,
    category: resolvedCategory,
    priority: resolvedPriority,
    location: input.location,
    timestamp: input.timestamp,
    reportedBy: input.reportedBy,
    status: "NEW",
    summary: ai.summary,
    slaDueAt,
    createdAt,
    updatedAt: createdAt
  };

  store.requests.unshift(request);

  if (request.priority === "CRITICAL") {
    addAlert({
      requestId: request.id,
      type: "CRITICAL_CREATED",
      message: `CRITICAL request created: ${request.requestCode} - ${request.title}`
    });
  }

  return request;
}

export function listRequests(filters: { status?: RequestStatus; category?: string; priority?: string }) {
  return store.requests.filter((item) => {
    if (filters.status && item.status !== filters.status) return false;
    if (filters.category && item.category !== filters.category) return false;
    if (filters.priority && item.priority !== filters.priority) return false;
    return true;
  });
}

export function assignRequest(id: string, assignee: string) {
  const req = store.requests.find((item) => item.id === id);
  if (!req) return null;

  req.assignee = assignee;
  if (req.status === "NEW") {
    req.status = "ASSIGNED";
  }
  req.updatedAt = nowIso();

  return req;
}

export function updateStatus(id: string, nextStatus: RequestStatus) {
  const req = store.requests.find((item) => item.id === id);
  if (!req) return { error: "NOT_FOUND" as const };

  const allowed = statusTransitions[req.status];
  if (!allowed.includes(nextStatus)) {
    return {
      error: "INVALID_STATE_TRANSITION" as const,
      details: {
        from: req.status,
        to: nextStatus
      }
    };
  }

  req.status = nextStatus;
  req.updatedAt = nowIso();

  return { request: req };
}

export function evaluateSlaBreaches() {
  const now = Date.now();

  for (const req of store.requests) {
    const isOpen = req.status !== "COMPLETED";
    const breached = new Date(req.slaDueAt).getTime() < now;
    const alreadyAlerted = store.alerts.some((a) => a.requestId === req.id && a.type === "SLA_BREACHED");

    if (isOpen && breached && !alreadyAlerted) {
      addAlert({
        requestId: req.id,
        type: "SLA_BREACHED",
        message: `SLA breached for ${req.requestCode}`
      });
    }
  }
}

export function getAlerts() {
  return store.alerts;
}

export function getDashboard(): DashboardData {
  evaluateSlaBreaches();

  const byStatus: DashboardData["byStatus"] = {
    NEW: 0,
    ASSIGNED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0
  };

  const byPriority: DashboardData["byPriority"] = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0
  };

  for (const req of store.requests) {
    byStatus[req.status] += 1;
    byPriority[req.priority] += 1;
  }

  const open = store.requests.filter((item) => item.status !== "COMPLETED").length;
  const criticalOpen = store.requests.filter((item) => item.status !== "COMPLETED" && item.priority === "CRITICAL").length;
  const slaBreached = store.alerts.filter((item) => item.type === "SLA_BREACHED").length;

  return {
    total: store.requests.length,
    open,
    criticalOpen,
    slaBreached,
    byStatus,
    byPriority
  };
}
