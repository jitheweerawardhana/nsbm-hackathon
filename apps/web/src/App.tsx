import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import type { ServiceRequest } from "@nsbm/shared";

type Filters = {
  status: string;
  category: string;
  priority: string;
};

const initialForm = {
  title: "",
  description: "",
  category: "AUTO",
  priority: "AUTO",
  location: "",
  timestamp: new Date().toISOString()
};

export default function App() {
  const [items, setItems] = useState<ServiceRequest[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [filters, setFilters] = useState<Filters>({ status: "", category: "", priority: "" });
  const [form, setForm] = useState(initialForm);
  const [chatInput, setChatInput] = useState("");
  const [chatReply, setChatReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadAll() {
    const [reqs, db, alts] = await Promise.all([
      api.getRequests(filters),
      api.getDashboard(),
      api.getAlerts()
    ]);
    setItems(reqs);
    setDashboard(db);
    setAlerts(alts);
  }

  useEffect(() => {
    loadAll().catch(console.error);
  }, [filters.status, filters.category, filters.priority]);

  const criticalCount = useMemo(() => items.filter((x) => x.priority === "CRITICAL").length, [items]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createRequest({ ...form, timestamp: new Date().toISOString() });
      setForm(initialForm);
      await loadAll();
    } finally {
      setLoading(false);
    }
  }

  async function onAssign(id: string) {
    await api.assignRequest(id, "it.team.alpha");
    await loadAll();
  }

  async function onAdvance(item: ServiceRequest) {
    const next =
      item.status === "NEW"
        ? "ASSIGNED"
        : item.status === "ASSIGNED"
          ? "IN_PROGRESS"
          : item.status === "IN_PROGRESS"
            ? "COMPLETED"
            : "COMPLETED";

    if (next === item.status) return;
    await api.updateStatus(item.id, next);
    await loadAll();
  }

  async function onChat() {
    const result = await api.chat(chatInput);
    setChatReply(result.reply);
  }

  return (
    <div className="page">
      <header>
        <h1>NSBM Smart Service Platform</h1>
        <p>AI-powered request management with lifecycle, alerts, and chat assistant</p>
      </header>

      <section className="grid top">
        <div className="card">
          <h2>Dashboard</h2>
          <div className="stats">
            <div>Total: {dashboard?.total ?? 0}</div>
            <div>Open: {dashboard?.open ?? 0}</div>
            <div>Critical Open: {dashboard?.criticalOpen ?? 0}</div>
            <div>SLA Breached: {dashboard?.slaBreached ?? 0}</div>
            <div>Critical In View: {criticalCount}</div>
          </div>
        </div>

        <div className="card">
          <h2>AI Chat Assistant</h2>
          <div className="row">
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Describe issue in natural language" />
            <button onClick={onChat}>Analyze</button>
          </div>
          {chatReply && <p className="chat">{chatReply}</p>}
        </div>
      </section>

      <section className="grid">
        <form className="card" onSubmit={onCreate}>
          <h2>Create Request</h2>
          <input required value={form.title} onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))} placeholder="Title" />
          <textarea required value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} placeholder="Description" />
          <input required value={form.location} onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))} placeholder="Location" />
          <div className="row">
            <select value={form.category} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}>
              {[
                "AUTO",
                "NETWORK",
                "SERVER",
                "HARDWARE",
                "SOFTWARE",
                "FACILITIES",
                "SECURITY",
                "OTHER"
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <select value={form.priority} onChange={(e) => setForm((s) => ({ ...s, priority: e.target.value }))}>
              {["AUTO", "LOW", "MEDIUM", "HIGH", "CRITICAL"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          <button disabled={loading} type="submit">
            {loading ? "Creating..." : "Create Request"}
          </button>
        </form>

        <div className="card">
          <h2>Filters</h2>
          <div className="row">
            <select value={filters.status} onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="NEW">NEW</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
            <select value={filters.category} onChange={(e) => setFilters((s) => ({ ...s, category: e.target.value }))}>
              <option value="">All Category</option>
              <option value="NETWORK">NETWORK</option>
              <option value="SERVER">SERVER</option>
              <option value="HARDWARE">HARDWARE</option>
              <option value="SOFTWARE">SOFTWARE</option>
              <option value="FACILITIES">FACILITIES</option>
              <option value="SECURITY">SECURITY</option>
              <option value="OTHER">OTHER</option>
            </select>
            <select value={filters.priority} onChange={(e) => setFilters((s) => ({ ...s, priority: e.target.value }))}>
              <option value="">All Priority</option>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Requests</h2>
        <div className="table">
          <div className="thead">
            <span>Code</span><span>Title</span><span>Category</span><span>Priority</span><span>Status</span><span>Actions</span>
          </div>
          {items.map((item) => (
            <div className="trow" key={item.id}>
              <span>{item.requestCode}</span>
              <span>{item.title}</span>
              <span>{item.category}</span>
              <span>{item.priority}</span>
              <span>{item.status}</span>
              <span className="row">
                <button onClick={() => onAssign(item.id)}>Assign</button>
                <button onClick={() => onAdvance(item)}>Advance</button>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Alerts</h2>
        {alerts.length === 0 && <p>No alerts yet</p>}
        {alerts.map((alert) => (
          <div key={alert.id} className="alert">
            <strong>{alert.type}</strong> - {alert.message}
          </div>
        ))}
      </section>
    </div>
  );
}
