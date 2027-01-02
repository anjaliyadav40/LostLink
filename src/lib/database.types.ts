export type ReportKind = "lost" | "found";
export type ReportStatus = "pending" | "active" | "resolved" | "rejected";
export type ClaimStatus = "pending" | "approved" | "rejected" | "withdrawn";
export type ProfileRole = "user" | "admin";

export interface ProfileRow {
  id: string; full_name: string; avatar_url: string | null; role: ProfileRole; created_at: string; updated_at: string;
}
export interface ReportRow {
  id: string; user_id: string | null; kind: ReportKind; title: string; description: string; category: string;
  campus_zone: string; specific_location: string | null; event_date: string; image_path: string | null;
  status: ReportStatus; resolved_at: string | null; created_at: string; updated_at: string;
}
export interface ClaimRow {
  id: string; report_id: string; claimant_id: string | null; message: string; proof_note: string | null;
  status: ClaimStatus; created_at: string; updated_at: string;
}
export interface NotificationRow {
  id: string; user_id: string; report_id: string | null; claim_id: string | null; title: string; body: string;
  read_at: string | null; created_at: string;
}
export interface ContactRow { email: string | null; phone: string | null; }

export interface Database {
  public: {
    Tables: {
      profiles: { Row: ProfileRow; Insert: Pick<ProfileRow,"id"|"full_name"> & Partial<Pick<ProfileRow,"avatar_url"|"role">>; Update: Partial<Pick<ProfileRow,"full_name"|"avatar_url">>; Relationships: [] };
      reports: { Row: ReportRow; Insert: Omit<ReportRow,"id"|"created_at"|"updated_at"|"resolved_at"> & Partial<Pick<ReportRow,"id"|"created_at"|"updated_at"|"resolved_at">>; Update: Partial<Pick<ReportRow,"title"|"description"|"category"|"campus_zone"|"specific_location"|"event_date"|"image_path"|"status"|"resolved_at">>; Relationships: [] };
      claims: { Row: ClaimRow; Insert: Pick<ClaimRow,"report_id"|"message"> & Partial<Pick<ClaimRow,"claimant_id"|"proof_note"|"status">>; Update: Partial<Pick<ClaimRow,"message"|"proof_note"|"status">>; Relationships: [] };
      notifications: { Row: NotificationRow; Insert: Pick<NotificationRow,"user_id"|"title"|"body"> & Partial<Pick<NotificationRow,"report_id"|"claim_id"|"read_at">>; Update: Partial<Pick<NotificationRow,"read_at">>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: {
      review_claim: { Args: { p_claim_id: string; p_decision: "approved"|"rejected" }; Returns: ClaimRow };
      review_report: { Args: { p_report_id: string; p_decision: "active"|"rejected" }; Returns: ReportRow };
      submit_public_report: { Args: { p_kind: string; p_title: string; p_description: string; p_category: string; p_campus_zone: string; p_specific_location: string; p_event_date: string; p_email: string; p_phone: string }; Returns: ReportRow };
      submit_public_claim: { Args: { p_report_id: string; p_message: string; p_proof_note: string; p_email: string; p_phone: string }; Returns: ClaimRow };
      admin_get_report_contact: { Args: { p_report_id: string }; Returns: ContactRow[] };
      admin_get_claim_contact: { Args: { p_claim_id: string }; Returns: ContactRow[] };
      admin_review_public_claim: { Args: { p_claim_id: string; p_decision: string }; Returns: ClaimRow };
    };
    Enums: Record<string, never>; CompositeTypes: Record<string, never>;
  };
}
