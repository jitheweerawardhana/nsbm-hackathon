import type { AiAnalysis, Category, Priority } from "@nsbm/shared";

const criticalWords = ["down", "outage", "exam", "not responding", "security breach", "fire"];
const highWords = ["slow", "unstable", "failure", "disconnect", "cannot access"];

function detectCategory(text: string): Exclude<Category, "AUTO"> {
  const normalized = text.toLowerCase();

  if (normalized.includes("wifi") || normalized.includes("network") || normalized.includes("internet")) return "NETWORK";
  if (normalized.includes("server") || normalized.includes("database") || normalized.includes("backend")) return "SERVER";
  if (normalized.includes("laptop") || normalized.includes("printer") || normalized.includes("hardware")) return "HARDWARE";
  if (normalized.includes("software") || normalized.includes("app") || normalized.includes("login")) return "SOFTWARE";
  if (normalized.includes("door") || normalized.includes("power") || normalized.includes("ac")) return "FACILITIES";
  if (normalized.includes("attack") || normalized.includes("phishing") || normalized.includes("security")) return "SECURITY";

  return "OTHER";
}

function detectPriority(text: string): Exclude<Priority, "AUTO"> {
  const normalized = text.toLowerCase();

  if (criticalWords.some((word) => normalized.includes(word))) return "CRITICAL";
  if (highWords.some((word) => normalized.includes(word))) return "HIGH";
  if (normalized.includes("minor") || normalized.includes("whenever possible")) return "LOW";

  return "MEDIUM";
}

export function analyzeRequest(input: { title: string; description: string; location: string }): AiAnalysis {
  const combined = `${input.title}. ${input.description}`;
  const predictedCategory = detectCategory(combined);
  const predictedPriority = detectPriority(combined);

  const summary = `${input.title} at ${input.location}`.slice(0, 80);

  const suggestedActions = predictedPriority === "CRITICAL"
    ? [
        "Notify IT incident channel immediately",
        "Assign response team lead",
        "Start service restoration checklist"
      ]
    : [
        "Assign relevant support team",
        "Collect diagnostics and logs",
        "Provide progress update to reporter"
      ];

  const confidence = predictedPriority === "CRITICAL" ? 0.93 : 0.82;

  return {
    predictedCategory,
    predictedPriority,
    summary,
    suggestedActions,
    confidence
  };
}

export function chatToDraft(message: string) {
  const analysis = analyzeRequest({
    title: message.slice(0, 50),
    description: message,
    location: "Main Campus"
  });

  return {
    reply: `I can create this as a ${analysis.predictedPriority} ${analysis.predictedCategory} request. Shall I proceed?`,
    structuredDraft: {
      title: message.slice(0, 60),
      category: analysis.predictedCategory,
      priority: analysis.predictedPriority,
      location: "Main Campus"
    }
  };
}
