import type { ServiceRequest } from "@nsbm/shared";

const BASE_URL = "http://localhost:8080/api/v1";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json"
    },
    ...init
  });

  const payload = await res.json();
  if (!res.ok || !payload.success) {
    throw new Error(payload?.error?.code || "Request failed");
  }

  return payload.data;
}

export const api = {
  getRequests: (filters?: { status?: string; category?: string; priority?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.category) params.set("category", filters.category);
    if (filters?.priority) params.set("priority", filters.priority);
    const query = params.toString() ? `?${params.toString()}` : "";

    return request<ServiceRequest[]>(`/requests${query}`);
  },
  createRequest: (body: any) =>
    request<ServiceRequest>("/requests", {
      method: "POST",
      body: JSON.stringify(body)
    }),
  assignRequest: (id: string, assignee: string) =>
    request<ServiceRequest>(`/requests/${id}/assign`, {
      method: "PUT",
      body: JSON.stringify({ assignee, assignedBy: "web.supervisor" })
    }),
  updateStatus: (id: string, status: string) =>
    request<ServiceRequest>(`/requests/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, updatedBy: "web.operator" })
    }),
  getDashboard: () => request<any>("/dashboard"),
  getAlerts: () => request<any[]>("/alerts"),
  chat: (message: string) =>
    request<any>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message, userId: "web.user", sessionId: "demo-session" })
    })
};
