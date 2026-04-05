export type RequestStatus = "NEW" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "AUTO";

export type Category =
  | "NETWORK"
  | "SERVER"
  | "HARDWARE"
  | "SOFTWARE"
  | "FACILITIES"
  | "SECURITY"
  | "OTHER"
  | "AUTO";

export interface ServiceRequestInput {
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  location: string;
  timestamp: string;
  reportedBy?: string;
}

export interface ServiceRequest extends Omit<ServiceRequestInput, "category" | "priority"> {
  id: string;
  requestCode: string;
  category: Exclude<Category, "AUTO">;
  priority: Exclude<Priority, "AUTO">;
  status: RequestStatus;
  summary: string;
  slaDueAt: string;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiAnalysis {
  predictedCategory: Exclude<Category, "AUTO">;
  predictedPriority: Exclude<Priority, "AUTO">;
  summary: string;
  suggestedActions: string[];
  confidence: number;
}

export interface DashboardData {
  total: number;
  open: number;
  criticalOpen: number;
  slaBreached: number;
  byStatus: Record<RequestStatus, number>;
  byPriority: Record<Exclude<Priority, "AUTO">, number>;
}
