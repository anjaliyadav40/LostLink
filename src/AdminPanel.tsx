import { useEffect, useState } from "react";
import { Check, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { getClaimContact, getReportContact, listAdminClaims, listAdminReports, reviewReport } from "./lib/adminService";
import { reviewPublicClaim } from "./lib/claimService";
import type { ClaimRow, ContactRow, ReportRow } from "./lib/database.types";

type Filter="pending"|"active"|"resolved"|"rejected"|"all";
export function AdminPanel({onNotice}:{onNotice:(message:string)=>void}){
 const [reports,setReports]=useState<ReportRow[]>([]);
 const [claims,setClaims]=useState<ClaimRow[]>([]);
 const [contacts,setContacts]=useState<Record<string,ContactRow>>({});
 const [filter,setFilter]=useState<Filter>("pending");
 const [loading,setLoading]=useState(true);
 const [working,setWorking]=useState<string|null>(null);
 async function refresh(){
  setLoading(true);
  try{
   const [r,c]=await Promise.all([listAdminReports("all"),listAdminClaims()]);
   setReports(r);setClaims(c);
   const claimReportIds=[...new Set([...r.filter(x=>x.status==="pending").map(x=>x.id),...c.filter(x=>x.status==="pending").map(x=>x.report_id)])];
   const pairs=await Promise.all([
    ...claimReportIds.map(async id=>[id,await getReportContact(id)] as const),
    ...c.filter(x=>x.status==="pending").map(async x=>[x.id,await getClaimContact(x.id)] as const)
   ]);
   setContacts(Object.fromEntries(pairs.filter((x):x is readonly [string,ContactRow]=>Boolean(x[1])).map(([id,contact])=>[id,contact!])));
  }catch(error){onNotice(error instanceof Error?error.message:"Could not load moderation queue.");}
  finally{setLoading(false);}
 }
 useEffect(()=>{void refresh();},[]);
 async function decideReport(report:ReportRow,status:"active"|"rejected"){
  setWorking(report.id);try{await reviewReport(report.id,status);onNotice(status==="active"?"Report approved and published.":"Report rejected.");await refresh();}
  catch(error){onNotice(error instanceof Error?error.message:"Could not review report.");}finally{setWorking(null);}
 }
 async function decideClaim(claim:ClaimRow,status:"approved"|"rejected"){
  setWorking(claim.id);try{await reviewPublicClaim(claim.id,status);onNotice(status==="approved"?"Claim approved. The report is now resolved.":"Claim rejected.");await refresh();}
  catch(error){onNotice(error instanceof Error?error.message:"Could not review claim.");}finally{setWorking(null);}
 }
 const visible=filter==="all"?reports:reports.filter(x=>x.status===filter);
 return <div className="ll-admin">
  <div className="ll-admin-intro"><ShieldCheck size={20}/><p>Review genuine submissions. Contact details are visible only in this administrator panel. LostLink does not automatically send email or SMS.</p></div>
  <div className="ll-admin-stats">{(["pending","active","resolved","rejected"] as const).map(s=><div key={s}><b>{reports.filter(x=>x.status===s).length}</b><small>{s}</small></div>)}</div>
  <h3>Item reports</h3>
  <div className="ll-admin-filters">{(["pending","active","resolved","rejected","all"] as Filter[]).map(v=><button key={v} className={filter===v?"active":""} onClick={()=>setFilter(v)}>{v}</button>)}</div>
  {loading?<div className="ll-dashboard-loading"><LoaderCircle size={20}/> Loading moderation queue…</div>:visible.length?<div className="ll-admin-list">{visible.map(report=><article className="ll-admin-card" key={report.id}>
   <div className="ll-admin-card-top"><span>{report.kind.toUpperCase()} · {report.category}</span><em className={"ll-status "+report.status}>{report.status}</em></div>
   <h3>{report.title}</h3><p>{report.description}</p>
   <div className="ll-admin-meta"><span>{report.campus_zone}{report.specific_location?" · "+report.specific_location:""}</span><span>Item date: {report.event_date}</span><span>Submitted: {new Date(report.created_at).toLocaleString()}</span></div>
   {contacts[report.id]&&<p><b>Private submitter contact:</b> {contacts[report.id].email||"No email"} · {contacts[report.id].phone||"No phone"}</p>}
   {report.status==="pending"&&<div className="ll-admin-actions"><button disabled={working===report.id} onClick={()=>void decideReport(report,"active")}><Check size={14}/> Approve & publish</button><button disabled={working===report.id} onClick={()=>void decideReport(report,"rejected")}><X size={14}/> Reject</button></div>}
  </article>)}</div>:<div className="ll-dashboard-empty">No {filter==="all"?"":filter+" "}reports.</div>}
  <h3>Ownership claims</h3>
  {claims.length?<div className="ll-admin-list">{claims.map(claim=><article className="ll-admin-card" key={claim.id}>
   <div className="ll-admin-card-top"><span>CLAIM · {claim.report_id}</span><em className={"ll-status "+claim.status}>{claim.status}</em></div>
   <p>{claim.message}</p>{claim.proof_note&&<p><b>Private proof:</b> {claim.proof_note}</p>}
   {contacts[claim.id]&&<p><b>Private claimant contact:</b> {contacts[claim.id].email||"No email"} · {contacts[claim.id].phone||"No phone"}</p>}
   {claim.status==="pending"&&<div className="ll-admin-actions"><button disabled={working===claim.id} onClick={()=>void decideClaim(claim,"approved")}><Check size={14}/> Approve claim</button><button disabled={working===claim.id} onClick={()=>void decideClaim(claim,"rejected")}><X size={14}/> Reject claim</button></div>}
  </article>)}</div>:<div className="ll-dashboard-empty">No ownership claims yet.</div>}
 </div>;
}
