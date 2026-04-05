import { z } from "zod";

const categorySchema = z.enum([
  "NETWORK",
  "SERVER",
  "HARDWARE",
  "SOFTWARE",
  "FACILITIES",
  "SECURITY",
  "OTHER",
  "AUTO"
]);

const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "AUTO"]);

export const createRequestSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(8),
  category: categorySchema,
  priority: prioritySchema,
  location: z.string().min(2).max(160),
  timestamp: z.string().datetime(),
  reportedBy: z.string().min(2).max(120).optional()
});

export const updateStatusSchema = z.object({
  status: z.enum(["NEW", "ASSIGNED", "IN_PROGRESS", "COMPLETED"]),
  note: z.string().max(500).optional(),
  updatedBy: z.string().min(2).max(120)
});

export const assignSchema = z.object({
  assignee: z.string().min(2).max(120),
  assignedBy: z.string().min(2).max(120)
});

export const aiAnalyzeSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(8),
  location: z.string().min(2).max(160)
});

export const aiChatSchema = z.object({
  message: z.string().min(3),
  userId: z.string().min(2).optional(),
  sessionId: z.string().min(2).optional()
});
