import { requireSupabase } from "./supabase";
import type { ReportKind, ReportRow } from "./database.types";

export type ReportFilters = {
  kind?: ReportKind | "all";
  category?: string;
  campusZone?: string;
  search?: string;
};

export type CreateReportInput = {
  kind: ReportKind;
  title: string;
  description: string;
  category: string;
  campusZone: string;
  specificLocation?: string;
  eventDate: string;
  email: string;
  phone: string;
};

export async function listReports(filters: ReportFilters = {}): Promise<ReportRow[]> {
  const client = requireSupabase();
  let query = client.from("reports").select("*").eq("status", "active").order("created_at", { ascending: false });
  if (filters.kind && filters.kind !== "all") query = query.eq("kind", filters.kind);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.campusZone && filters.campusZone !== "All campus") query = query.eq("campus_zone", filters.campusZone);
  const term = filters.search?.trim();
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,specific_location.ilike.%${term}%`);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function createReport(input: CreateReportInput): Promise<ReportRow> {
  const { data, error } = await requireSupabase().rpc("submit_public_report", {
    p_kind: input.kind,
    p_title: input.title.trim(),
    p_description: input.description.trim(),
    p_category: input.category,
    p_campus_zone: input.campusZone,
    p_specific_location: input.specificLocation?.trim() || "",
    p_event_date: input.eventDate,
    p_email: input.email.trim(),
    p_phone: input.phone.trim(),
  });
  if (error) throw error;
  return data;
}

export async function listMyReports(userId:string):Promise<ReportRow[]>{
 const {data,error}=await requireSupabase().from("reports").select("*").eq("user_id",userId).order("created_at",{ascending:false});
 if(error) throw error; return data??[];
}
export async function updateOwnReportStatus(reportId:string,status:"active"|"resolved"){
 const {data,error}=await requireSupabase().from("reports").update({status,resolved_at:status==="resolved"?new Date().toISOString():null}).eq("id",reportId).select("*").single();
 if(error) throw error; return data;
}
