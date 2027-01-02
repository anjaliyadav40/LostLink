import { requireSupabase } from "./supabase";
import type { ClaimRow } from "./database.types";

export type CreateClaimInput = {
  reportId: string;
  message: string;
  proofNote?: string;
  email: string;
  phone: string;
};

export async function createClaim(input: CreateClaimInput): Promise<ClaimRow> {
  const { data, error } = await requireSupabase().rpc("submit_public_claim", {
    p_report_id: input.reportId,
    p_message: input.message.trim(),
    p_proof_note: input.proofNote?.trim() || "",
    p_email: input.email.trim(),
    p_phone: input.phone.trim(),
  });
  if (error) throw error;
  return data;
}

export async function reviewPublicClaim(claimId: string, decision: "approved" | "rejected"): Promise<ClaimRow> {
  const { data, error } = await requireSupabase().rpc("admin_review_public_claim", {
    p_claim_id: claimId,
    p_decision: decision,
  });
  if (error) throw error;
  return data;
}

export async function reviewClaim(claimId:string,decision:"approved"|"rejected"):Promise<ClaimRow>{
 const {data,error}=await requireSupabase().rpc("review_claim",{p_claim_id:claimId,p_decision:decision});
 if(error) throw error; return data;
}
export async function listMyClaims(userId:string):Promise<ClaimRow[]>{
 const {data,error}=await requireSupabase().from("claims").select("*").eq("claimant_id",userId).order("created_at",{ascending:false});
 if(error) throw error; return data??[];
}
export async function listClaimsForMyReports(reportIds:string[]):Promise<ClaimRow[]>{
 if(!reportIds.length)return [];
 const {data,error}=await requireSupabase().from("claims").select("*").in("report_id",reportIds).order("created_at",{ascending:false});
 if(error) throw error; return data??[];
}
export async function withdrawClaim(claimId:string){
 const {data,error}=await requireSupabase().from("claims").update({status:"withdrawn"}).eq("id",claimId).eq("status","pending").select("*").single();
 if(error) throw error; return data;
}
