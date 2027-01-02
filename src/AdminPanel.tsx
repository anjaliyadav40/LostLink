import { useEffect, useMemo, useState } from "react";
import { Check, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { listAdminReports, reviewReport } from "./lib/adminService";
import type { ReportRow } from "./lib/database.types";

type Filter = "pending" | "active" | "resolved" | "rejected" | "all";

export function AdminPanel({ onNotice }: { onNotice: (message: string) => void }) {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);

  async function refresh(nextFilter: Filter = filter) {
    setLoading(true);
    try {
      setReports(await listAdminReports("all"));
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not load admin reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(filter); }, [filter]);

  async function decide(report: ReportRow, status: "active" | "rejected") {
    setWorking(report.id);
    try {
      await reviewReport(report.id, status);
      onNotice(status === "active" ? "Report approved and published." : "Report rejected.");
      await refresh(filter);
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not review report.");
    } finally {
      setWorking(null);
    }
  }

  const visibleReports = useMemo(() => filter === "all" ? reports : reports.filter((report) => report.status === filter), [reports, filter]);

  const counts = useMemo(() => ({
    pending: reports.filter((r) => r.status === "pending").length,
    active: reports.filter((r) => r.status === "active").length,
    resolved: reports.filter((r) => r.status === "resolved").length,
    rejected: reports.filter((r) => r.status === "rejected").length,
  }), [reports]);

  return <div className="ll-admin">
    <div className="ll-admin-intro"><ShieldCheck size={20}/><p>Review real community submissions. Approval publishes a report in the campus finder.</p></div>
    <div className="ll-admin-stats">
      <div><b>{counts.pending}</b><small>Pending</small></div>
      <div><b>{counts.active}</b><small>Active</small></div>
      <div><b>{counts.resolved}</b><small>Resolved</small></div>
      <div><b>{counts.rejected}</b><small>Rejected</small></div>
    </div>
    <div className="ll-admin-filters">{(["pending","active","resolved","rejected","all"] as Filter[]).map((value) => <button key={value} className={filter===value?"active":""} onClick={()=>setFilter(value)}>{value}</button>)}</div>
    {loading ? <div className="ll-dashboard-loading"><LoaderCircle size={20}/> Loading reports…</div> :
      visibleReports.length ? <div className="ll-admin-list">{visibleReports.map((report) => <article className="ll-admin-card" key={report.id}>
        <div className="ll-admin-card-top"><span>{report.kind.toUpperCase()} · {report.category}</span><em className={"ll-status "+report.status}>{report.status}</em></div>
        <h3>{report.title}</h3>
        <p>{report.description}</p>
        <div className="ll-admin-meta"><span>{report.campus_zone}{report.specific_location?" · "+report.specific_location:""}</span><span>Item date: {report.event_date}</span><span>Submitted: {new Date(report.created_at).toLocaleString()}</span><span>Report ID: {report.id}</span></div>
        {report.status==="pending"&&<div className="ll-admin-actions"><button disabled={working===report.id} onClick={()=>void decide(report,"active")}><Check size={14}/> Approve & publish</button><button disabled={working===report.id} onClick={()=>void decide(report,"rejected")}><X size={14}/> Reject</button></div>}
      </article>)}</div> : <div className="ll-dashboard-empty">No {filter==="all"?"":filter+" "}reports found.</div>}
  </div>;
}
