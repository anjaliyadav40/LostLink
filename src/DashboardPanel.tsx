import { useEffect, useState } from "react";
import { Bell, Check, Clock3, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { listMyReports } from "./lib/reportService";
import { listMyClaims, listClaimsForMyReports, reviewClaim, withdrawClaim } from "./lib/claimService";
import { listNotifications, markAllNotificationsRead } from "./lib/notificationService";
import type { ClaimRow, NotificationRow, ReportRow } from "./lib/database.types";

export function DashboardPanel({ userId, onNotice }: { userId: string; onNotice: (message: string) => void }) {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [myClaims, setMyClaims] = useState<ClaimRow[]>([]);
  const [receivedClaims, setReceivedClaims] = useState<ClaimRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const [owned, claims, alerts] = await Promise.all([
        listMyReports(userId),
        listMyClaims(userId),
        listNotifications(userId),
      ]);
      const incoming = await listClaimsForMyReports(owned.map((report) => report.id));
      setReports(owned);
      setMyClaims(claims);
      setReceivedClaims(incoming);
      setNotifications(alerts);
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not load your dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, [userId]);

  async function decide(claimId: string, decision: "approved" | "rejected") {
    setWorking(claimId);
    try {
      await reviewClaim(claimId, decision);
      onNotice(decision === "approved" ? "Claim approved and report marked resolved." : "Claim rejected.");
      await refresh();
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not review claim.");
    } finally {
      setWorking(null);
    }
  }

  async function withdraw(claimId: string) {
    setWorking(claimId);
    try {
      await withdrawClaim(claimId);
      onNotice("Claim withdrawn.");
      await refresh();
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not withdraw claim.");
    } finally {
      setWorking(null);
    }
  }

  async function readAll() {
    try {
      await markAllNotificationsRead(userId);
      await refresh();
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Could not update notifications.");
    }
  }

  if (loading) return <div className="ll-dashboard-loading"><LoaderCircle size={20}/> Loading your dashboard…</div>;

  return <div className="ll-dashboard">
    <section><div className="ll-dashboard-heading"><h3>My reports</h3><span>{reports.length}</span></div>
      {reports.length ? reports.map((report) => <article className="ll-dashboard-row" key={report.id}>
        <div><b>{report.title}</b><small>{report.kind.toUpperCase()} · {report.campus_zone} · {new Date(report.created_at).toLocaleDateString()}</small></div>
        <em className={"ll-status "+report.status}>{report.status}</em>
      </article>) : <p className="ll-dashboard-empty">You have not submitted any reports.</p>}
    </section>
    <section><div className="ll-dashboard-heading"><h3>Claims received</h3><span>{receivedClaims.filter((claim) => claim.status === "pending").length} pending</span></div>
      {receivedClaims.length ? receivedClaims.map((claim) => {
        const report = reports.find((item) => item.id === claim.report_id);
        return <article className="ll-dashboard-row ll-claim-row" key={claim.id}>
          <div><b>{report?.title ?? "Your item"}</b><small>Claim message: {claim.message}</small>{claim.proof_note&&<small>Proof note: {claim.proof_note}</small>}<em className={"ll-status "+claim.status}>{claim.status}</em></div>
          {claim.status==="pending"&&<div className="ll-row-actions"><button disabled={working===claim.id} onClick={()=>void decide(claim.id,"approved")} aria-label="Approve claim"><Check size={15}/></button><button disabled={working===claim.id} onClick={()=>void decide(claim.id,"rejected")} aria-label="Reject claim"><X size={15}/></button></div>}
        </article>;
      }) : <p className="ll-dashboard-empty">No one has claimed your reports yet.</p>}
    </section>
    <section><div className="ll-dashboard-heading"><h3>My claims</h3></div>
      {myClaims.length ? myClaims.map((claim) => <article className="ll-dashboard-row" key={claim.id}><div><b>Claim request</b><small>{claim.message}</small></div><em className={"ll-status "+claim.status}>{claim.status}</em>{claim.status==="pending"&&<button className="ll-text-action" disabled={working===claim.id} onClick={()=>void withdraw(claim.id)}>Withdraw</button>}</article>) : <p className="ll-dashboard-empty">You have not claimed any items.</p>}
    </section>
    <section><div className="ll-dashboard-heading"><h3><Bell size={14}/> Notifications</h3><button className="ll-text-action" onClick={()=>void readAll()}>Mark all read</button></div>
      {notifications.length ? notifications.map((notification) => <article className={"ll-dashboard-row "+(!notification.read_at?"unread":"")} key={notification.id}><div><b>{notification.title}</b><small>{notification.body}</small><small>{new Date(notification.created_at).toLocaleString()}</small></div>{!notification.read_at&&<Clock3 size={14}/>}</article>) : <p className="ll-dashboard-empty">No notifications yet.</p>}
    </section>
  </div>;
}
