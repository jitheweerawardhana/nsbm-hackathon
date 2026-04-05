import type { RequestStatus, ServiceRequest } from "@nsbm/shared";

export interface Alert {
  id: string;
  requestId: string;
  type: "CRITICAL_CREATED" | "SLA_BREACHED";
  message: string;
  createdAt: string;
  acknowledged: boolean;
}

export interface RequestStore {
  requests: ServiceRequest[];
  alerts: Alert[];
}

export const statusTransitions: Record<RequestStatus, RequestStatus[]> = {
  NEW: ["ASSIGNED"],
  ASSIGNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: []
};
