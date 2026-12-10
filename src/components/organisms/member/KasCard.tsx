/*
-----------------------------------------
nama file: [ KasCard.tsx ]
fungsi [ Kartu status uang kas anggota per bulan (lunas / belum) beserta total tunggakan ]
-----------------------------------------------
*/

"use client";

import React, { useEffect, useState } from "react";
import { Check, Wallet, X } from "lucide-react";
import { DuesSummary, getMyDues } from "@/src/services";
import { CARD_CLASS, CardHeader, formatMonth, formatRupiah } from "./memberUi";

/** applicantId null = akun admin tanpa data anggota: tampilkan keterangan, bukan status pribadi */
export const KasCard: React.FC<{ applicantId: string | null }> = ({ applicantId }) => {
  const [dues, setDues] = useState<DuesSummary | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    if (applicantId) getMyDues(applicantId).then((d) => active && setDues(d));
    return () => {
      active = false;
    };
  }, [applicantId]);

  if (!applicantId) {
    return (
      <section className={`${CARD_CLASS} space-y-3`}>
        <CardHeader
          icon={<Wallet className="w-5 h-5" />}
          title="Uang Kas"
          subtitle="Anda masuk sebagai admin tanpa data keanggotaan, jadi tidak ada tagihan kas pribadi. Anggota melihat status lunas/belum per bulan di kartu ini."
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Nominal, bulan awal, dan pembayaran tiap anggota diatur bendahara di dashboard admin → menu Uang Kas.
        </p>
      </section>
    );
  }

  if (dues === undefined) return null;

  return (
    <section className={`${CARD_CLASS} space-y-4`}>
      <CardHeader
        icon={<Wallet className="w-5 h-5" />}
        title="Uang Kas"
        subtitle={dues ? `${formatRupiah(dues.amount)} per bulan` : "Uang kas belum diatur oleh bendahara."}
      />
      {dues && (
        <>
          <div
            className={`rounded-lg px-3.5 py-3 text-sm font-semibold ${
              dues.unpaidTotal > 0
                ? "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
            }`}
          >
            {dues.unpaidTotal > 0 ? `Belum dibayar: ${formatRupiah(dues.unpaidTotal)}` : "Semua bulan sudah lunas"}
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[...dues.months].reverse().map((m) => (
              <li
                key={m.period}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs"
              >
                <span className="text-zinc-700 dark:text-zinc-300">{formatMonth(m.period)}</span>
                {m.paid ? (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    <Check className="w-3.5 h-3.5" /> Lunas
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700 dark:text-amber-400">
                    <X className="w-3.5 h-3.5" /> Belum
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
