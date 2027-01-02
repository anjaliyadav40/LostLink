import { requireSupabase } from "./supabase";
import type { ClaimRow, ContactRow, ReportRow } from "./database.types";

export async function listAdminReports(status: "all"|"pending"|"active"|"resolved"|"rejected"="all"): Promise<ReportRow[]> {
  let query=requireSupabase().from("reports").select("*").order("created_at",{ascending:false}).limit(200);
  if(status!=="all") query=query.eq("status",status);
  const {data,error}=await query; if(error) throw error; return data??[];
}
export async function reviewReport(reportId:string,decision:"active"|"rejected"):Promise<ReportRow>{
  const {data,error}=await requireSupabase().rpc("review_report",{p_report_id:reportId,p_decision:decision});
  if(error) throw error; return data;
}
export async function listAdminClaims():Promise<ClaimRow[]>{
  const {data,error}=await requireSupabase().from("claims").select("*").order("created_at",{ascending:false}).limit(200);
  if(error) throw error; return data??[];
}
export async function getReportContact(reportId:string):Promise<ContactRow|null>{
  const {data,error}=await requireSupabase().rpc("admin_get_report_contact",{p_report_id:reportId});
  if(error) throw error; return data?.[0]??null;
}
export async function getClaimContact(claimId:string):Promise<ContactRow|null>{
  const {data,error}=await requireSupabase().rpc("admin_get_claim_contact",{p_claim_id:claimId});
  if(error) throw error; return data?.[0]??null;
}
