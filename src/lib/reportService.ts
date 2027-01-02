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
  photo?: File | null;
};

const PHOTO_BUCKET = "item-photos";

export async function listReports(filters: ReportFilters = {}): Promise<ReportRow[]> {
  const client = requireSupabase();
  let query = client
    .from("reports")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (filters.kind && filters.kind !== "all") query = query.eq("kind", filters.kind);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.campusZone && filters.campusZone !== "All campus") {
    query = query.eq("campus_zone", filters.campusZone);
  }
  const term = filters.search?.trim();
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,specific_location.ilike.%${term}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function listMyReports(userId: string): Promise<ReportRow[]> {
  const { data, error } = await requireSupabase()
    .from("reports")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createReport(userId: string, input: CreateReportInput): Promise<ReportRow> {
  const client = requireSupabase();
  let imagePath: string | null = null;

  if (input.photo) {
    if (!input.photo.type.startsWith("image/")) throw new Error("Please choose an image file.");
    if (input.photo.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
    const extension = input.photo.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExtension = /^[a-z0-9]{1,5}$/.test(extension) ? extension : "jpg";
    imagePath = `${userId}/${crypto.randomUUID()}.${safeExtension}`;
    const { error: uploadError } = await client.storage.from(PHOTO_BUCKET).upload(imagePath, input.photo, {
      cacheControl: "3600",
      upsert: false,
      contentType: input.photo.type,
    });
    if (uploadError) throw uploadError;
  }

  const { data, error } = await client.from("reports").insert({
    user_id: userId,
    kind: input.kind,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    campus_zone: input.campusZone,
    specific_location: input.specificLocation?.trim() || null,
    event_date: input.eventDate,
    image_path: imagePath,
    status: "pending",
  }).select("*").single();

  if (error) {
    if (imagePath) await client.storage.from(PHOTO_BUCKET).remove([imagePath]);
    throw error;
  }
  return data;
}

export async function getReportPhotoUrl(path: string, expiresInSeconds = 900): Promise<string> {
  const { data, error } = await requireSupabase()
    .storage.from(PHOTO_BUCKET)
    .createSignedUrl(path, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

export async function updateOwnReportStatus(reportId: string, status: "active" | "resolved") {
  const { data, error } = await requireSupabase()
    .from("reports")
    .update({ status, resolved_at: status === "resolved" ? new Date().toISOString() : null })
    .eq("id", reportId)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}
