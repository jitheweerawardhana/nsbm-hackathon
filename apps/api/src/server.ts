import "dotenv/config";
import cors from "cors";
import express from "express";
import { aiAnalyzeSchema, aiChatSchema, assignSchema, createRequestSchema, updateStatusSchema } from "./schemas.js";
import { analyzeRequest, chatToDraft } from "./ai.js";
import { assignRequest, createRequest, evaluateSlaBreaches, getAlerts, getDashboard, listRequests, updateStatus } from "./store.js";

const app = express();
const port = Number(process.env.PORT ?? 8080);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "*"
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" }, error: null });
});

app.post("/api/v1/requests", (req, res) => {
  const parsed = createRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, data: null, error: parsed.error.flatten() });
  }

  const created = createRequest(parsed.data);
  return res.status(201).json({ success: true, data: created, error: null });
});

app.get("/api/v1/requests", (req, res) => {
  evaluateSlaBreaches();
  const data = listRequests({
    status: req.query.status as any,
    category: req.query.category as string | undefined,
    priority: req.query.priority as string | undefined
  });

  return res.json({ success: true, data, error: null });
});

app.put("/api/v1/requests/:id/status", (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, data: null, error: parsed.error.flatten() });
  }

  const result = updateStatus(req.params.id, parsed.data.status);
  if ("error" in result) {
    if (result.error === "NOT_FOUND") {
      return res.status(404).json({ success: false, data: null, error: { code: "NOT_FOUND" } });
    }

    return res.status(409).json({
      success: false,
      data: null,
      error: {
        code: result.error,
        ...("details" in result ? { details: result.details } : {})
      }
    });
  }

  return res.json({ success: true, data: result.request, error: null });
});

app.put("/api/v1/requests/:id/assign", (req, res) => {
  const parsed = assignSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, data: null, error: parsed.error.flatten() });
  }

  const updated = assignRequest(req.params.id, parsed.data.assignee);
  if (!updated) {
    return res.status(404).json({ success: false, data: null, error: { code: "NOT_FOUND" } });
  }

  return res.json({ success: true, data: updated, error: null });
});

app.get("/api/v1/dashboard", (_req, res) => {
  return res.json({ success: true, data: getDashboard(), error: null });
});

app.get("/api/v1/alerts", (_req, res) => {
  evaluateSlaBreaches();
  return res.json({ success: true, data: getAlerts(), error: null });
});

app.post("/api/v1/ai/analyze", (req, res) => {
  const parsed = aiAnalyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, data: null, error: parsed.error.flatten() });
  }

  return res.json({ success: true, data: analyzeRequest(parsed.data), error: null });
});

app.post("/api/v1/ai/chat", (req, res) => {
  const parsed = aiChatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, data: null, error: parsed.error.flatten() });
  }

  return res.json({
    success: true,
    data: chatToDraft(parsed.data.message),
    error: null
  });
});

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
