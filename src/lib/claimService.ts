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
