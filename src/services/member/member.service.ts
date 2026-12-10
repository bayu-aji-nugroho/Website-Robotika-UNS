/*
-----------------------------------------
nama file: [ member.service.ts ]
fungsi [ Layanan portal anggota: profil anggota/admin, status uang kas per bulan, pengajuan peminjaman ruang/barang, jadwal ruang sekre, dan tautan Surat Edaran peminjaman ]
-----------------------------------------------
*/

import { supabase } from "../supabase/supabaseClient";

export interface MemberProfile {
  is_member: boolean;
  is_admin: boolean;
  admin_name: string | null;
  applicant_id: string | null;
  full_name: string | null;
  nim: string | null;
  division: string | null;
}

export async function getMemberProfile(): Promise<MemberProfile | null> {
  const { data, error } = await supabase.rpc("my_member_profile");
  if (error || !data) return null;
  return data as MemberProfile;
}

interface MemberSettings {
  dues_amount: number;
  dues_start_month: string | null;
  loan_se_path: string | null;
}

async function getMemberSettings(): Promise<MemberSettings | null> {
  const { data } = await supabase.from("member_settings").select("dues_amount, dues_start_month, loan_se_path").eq("id", 1).maybeSingle();
  return (data as MemberSettings | null) || null;
}

export interface DuesMonth {
  /** YYYY-MM-01 */
  period: string;
  paid: boolean;
}

export interface DuesSummary {
  amount: number;
  months: DuesMonth[];
  unpaidTotal: number;
}

/** Bulan dari awal kas sampai bulan ini (zona WIB), "YYYY-MM-01" */
export function monthsBetween(start: string, now = new Date()): string[] {
  const [sy, sm] = start.split("-").map(Number);
  const [ny, nm] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit" })
    .format(now)
    .split("-")
    .map(Number);
  const out: string[] = [];
  for (let y = sy, m = sm; y < ny || (y === ny && m <= nm); m === 12 ? (y++, (m = 1)) : m++) {
    out.push(`${y}-${String(m).padStart(2, "0")}-01`);
  }
  return out;
}

export async function getMyDues(applicantId: string): Promise<DuesSummary | null> {
  const settings = await getMemberSettings();
  if (!settings?.dues_start_month) return null;
  const { data } = await supabase.from("member_dues").select("period").eq("applicant_id", applicantId);
  const paid = new Set(((data || []) as { period: string }[]).map((d) => d.period));
  const months = monthsBetween(settings.dues_start_month).map((period) => ({ period, paid: paid.has(period) }));
  return {
    amount: settings.dues_amount,
    months,
    unpaidTotal: months.filter((m) => !m.paid).length * settings.dues_amount,
  };
}

export async function getLoanSeUrl(): Promise<string | null> {
  const settings = await getMemberSettings();
  if (!settings?.loan_se_path) return null;
  return supabase.storage.from("member-docs").getPublicUrl(settings.loan_se_path).data.publicUrl;
}

export type LoanKind = "ruang" | "barang";
export type LoanStatus = "pending" | "approved" | "rejected";

export interface LoanRequest {
  id: string;
  kind: LoanKind;
  item: string | null;
  start_at: string;
  end_at: string;
  purpose: string;
  status: LoanStatus;
  admin_note: string | null;
  created_at: string;
}

export async function getMyLoans(): Promise<LoanRequest[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data } = await supabase
    .from("loan_requests")
    .select("id, kind, item, start_at, end_at, purpose, status, admin_note, created_at")
    .eq("requester_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as LoanRequest[] | null) || [];
}

export async function createLoanRequest(input: {
  requesterName: string;
  kind: LoanKind;
  item: string;
  startAt: string;
  endAt: string;
  purpose: string;
}): Promise<string | null> {
  const { error } = await supabase.from("loan_requests").insert({
    requester_name: input.requesterName.trim().slice(0, 120),
    kind: input.kind,
    item: input.kind === "barang" ? input.item.trim().slice(0, 200) : null,
    start_at: input.startAt,
    end_at: input.endAt,
    purpose: input.purpose.trim().slice(0, 1000),
  });
  return error ? error.message : null;
}

export interface RoomBooking {
  start_at: string;
  end_at: string;
  requester_name: string;
  purpose: string;
}

export async function getRoomSchedule(from: Date, to: Date): Promise<RoomBooking[]> {
  const { data } = await supabase.rpc("room_schedule", { p_from: from.toISOString(), p_to: to.toISOString() });
  return (data as RoomBooking[] | null) || [];
}
