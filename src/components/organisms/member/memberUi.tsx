/*
-----------------------------------------
nama file: [ memberUi.tsx ]
fungsi [ Kelas gaya & format tanggal bersama untuk kartu-kartu portal anggota ]
-----------------------------------------------
*/

import React from "react";

export const CARD_CLASS =
  "bg-white dark:bg-[#18191e] border border-[#e4e4e7] dark:border-zinc-800 rounded-xl shadow-xs p-4 sm:p-6";
export const PRIMARY_BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#B22234] hover:bg-[#8B0000] text-white text-xs font-semibold rounded-md transition-colors shadow-xs cursor-pointer min-h-[44px] disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-[#B22234] focus-visible:ring-offset-2 focus-visible:outline-hidden";
export const INPUT_CLASS =
  "w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md text-sm text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#B22234] focus:ring-1 focus:ring-[#B22234]";

const TZ = "Asia/Jakarta";
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
export const formatMonth = (period: string) =>
  new Date(`${period}T00:00:00+07:00`).toLocaleDateString("id-ID", { timeZone: TZ, month: "long", year: "numeric" });
export const formatRupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export const CardHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => (
  <div className="flex items-start gap-3">
    <span className="text-[#B22234] mt-0.5 shrink-0">{icon}</span>
    <div className="space-y-0.5 min-w-0">
      <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{title}</h2>
      {subtitle && <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{subtitle}</p>}
    </div>
  </div>
);
