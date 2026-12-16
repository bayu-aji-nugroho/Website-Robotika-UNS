/*
-----------------------------------------
nama file: [ LoanRequestPanel.tsx ]
fungsi [ Halaman pengajuan peminjaman ruang sekre / barang: tautan Surat Edaran (SE), formulir pengajuan, dan riwayat pengajuan beserta status persetujuan admin ]
-----------------------------------------------
*/

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileText, Loader2, Send } from "lucide-react";
import { LoanKind, LoanRequest, LoanStatus, createLoanRequest, getLoanSeUrl, getMyLoans } from "@/src/services";
import { CARD_CLASS, CardHeader, INPUT_CLASS, PRIMARY_BUTTON_CLASS, formatDateTime } from "./memberUi";
import { RoomScheduleCard } from "./RoomScheduleCard";

const STATUS_META: Record<LoanStatus, { label: string; className: string }> = {
  pending: { label: "Menunggu konfirmasi", className: "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300" },
  approved: { label: "Disetujui", className: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300" },
  rejected: { label: "Ditolak", className: "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300" },
};

export const LoanRequestPanel: React.FC<{ requesterName: string }> = ({ requesterName }) => {
  const [seUrl, setSeUrl] = useState<string | null>(null);
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [kind, setKind] = useState<LoanKind>("ruang");
  // Nama peminjam bisa diubah (mis. atas nama tim/divisi); default nama akun
  const [borrower, setBorrower] = useState(requesterName);
  const [item, setItem] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [purpose, setPurpose] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadLoans = useCallback(() => getMyLoans().then(setLoans), []);

  useEffect(() => {
    getLoanSeUrl().then(setSeUrl);
    loadLoans();
  }, [loadLoans]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const start = new Date(startAt);
    const end = new Date(endAt);
    if (!startAt || !endAt || end <= start) return setMessage({ ok: false, text: "Waktu selesai harus setelah waktu mulai." });
    if (start < new Date()) return setMessage({ ok: false, text: "Waktu mulai tidak boleh di masa lalu." });
    if (kind === "barang" && item.trim().length < 2) return setMessage({ ok: false, text: "Isi nama barang yang dipinjam." });
    if (borrower.trim().length < 2) return setMessage({ ok: false, text: "Isi nama peminjam." });
    if (purpose.trim().length < 3) return setMessage({ ok: false, text: "Isi keperluan peminjaman." });
    setSaving(true);
    const err = await createLoanRequest({
      requesterName: borrower,
      kind,
      item,
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      purpose,
    });
    setSaving(false);
    if (err) return setMessage({ ok: false, text: `Pengajuan gagal dikirim: ${err}` });
    setMessage({ ok: true, text: "Pengajuan terkirim. Tunggu konfirmasi admin." });
    setItem("");
    setPurpose("");
    setStartAt("");
    setEndAt("");
    setAgreed(false);
    loadLoans();
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-start">
      <div className="space-y-3 sm:space-y-4 min-w-0">
        <section className={`${CARD_CLASS} space-y-4`}>
          <CardHeader
            icon={<FileText className="w-5 h-5" />}
            title="Surat Edaran (SE) Peminjaman"
            subtitle="Baca aturan peminjaman ruang sekre dan barang sebelum mengajukan."
          />
          {seUrl ? (
            <a href={seUrl} target="_blank" rel="noopener noreferrer" className={PRIMARY_BUTTON_CLASS}>
              <FileText className="w-4 h-4" />
              <span>Buka Surat Edaran</span>
            </a>
          ) : (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Surat Edaran belum diunggah admin.</p>
          )}
        </section>

        <form onSubmit={submit} className={`${CARD_CLASS} space-y-4`}>
          <CardHeader icon={<Send className="w-5 h-5" />} title="Ajukan Peminjaman" />
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Jenis peminjaman</legend>
            <div className="flex gap-2">
              {(["ruang", "barang"] as const).map((k) => (
                <label
                  key={k}
                  className={`flex-1 text-center px-3 py-2 rounded-md border text-xs font-semibold cursor-pointer ${
                    kind === k
                      ? "border-[#B22234] bg-[#B22234]/5 text-[#B22234] dark:text-[#ff6b7d]"
                      : "border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                  }`}
                >
                  <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
                  {k === "ruang" ? "Ruang Sekre" : "Barang"}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Nama peminjam</span>
            <input
              value={borrower}
              onChange={(e) => setBorrower(e.target.value)}
              maxLength={120}
              required
              placeholder="Nama lengkap atau nama tim/divisi"
              className={INPUT_CLASS}
            />
          </label>
          {kind === "barang" && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Nama barang & jumlah</span>
              <input value={item} onChange={(e) => setItem(e.target.value)} maxLength={200} placeholder="mis. Solder 2 buah, multimeter 1" className={INPUT_CLASS} />
            </label>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Waktu mulai</span>
              <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} required className={INPUT_CLASS} />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Waktu selesai (hingga)</span>
              <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} required className={INPUT_CLASS} />
            </label>
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Keperluan</span>
            <textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={1000} rows={3} required className={INPUT_CLASS} />
          </label>
          <label className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-[#B22234]" />
            <span>Saya sudah membaca Surat Edaran dan bersedia mematuhi aturan peminjaman.</span>
          </label>
          {message && (
            <p role="status" className={`text-xs font-medium ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              {message.text}
            </p>
          )}
          <button type="submit" disabled={saving || !agreed} className={`${PRIMARY_BUTTON_CLASS} w-full`}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{saving ? "Mengirim..." : "Kirim Pengajuan"}</span>
          </button>
        </form>
      </div>

      <div className="space-y-3 sm:space-y-4 min-w-0">
        <RoomScheduleCard refreshKey={refreshKey} />
        <section className={`${CARD_CLASS} space-y-3`}>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Pengajuan Saya</h2>
          {loans.length === 0 && <p className="text-xs text-zinc-500 dark:text-zinc-400">Belum ada pengajuan.</p>}
          <ul className="space-y-2">
            {loans.map((l) => (
              <li key={l.id} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {l.kind === "ruang" ? "Ruang Sekre" : l.item}
                  </span>
                  <span className={`shrink-0 px-2 py-0.5 rounded font-semibold ${STATUS_META[l.status].className}`}>
                    {STATUS_META[l.status].label}
                  </span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400">
                  <span className="font-semibold">Mulai</span> {formatDateTime(l.start_at)} <span className="font-semibold">hingga</span>{" "}
                  {formatDateTime(l.end_at)}
                </p>
                <p className="text-zinc-600 dark:text-zinc-400">{l.purpose}</p>
                {l.admin_note && <p className="text-zinc-500 italic">Catatan admin: {l.admin_note}</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
