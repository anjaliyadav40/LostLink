import { requireSupabase } from "./supabase";
import type { ReportRow } from "./database.types";

export async function listAdminReports(status: "all" | "pending" | "active" | "resolved" | "rejected" = "all"): Promise<ReportRow[]> {
  const client = requireSupabase();
  let query = client.from("reports").select("*").order("created_at", { ascending: false }).limit(200);
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function reviewReport(reportId: string, decision: "active" | "rejected"): Promise<ReportRow> {
  const { data, error } = await requireSupabase().rpc("review_report", {
    p_report_id: reportId,
    p_decision: decision,
  });
  if (error) throw error;
  return data;
}
