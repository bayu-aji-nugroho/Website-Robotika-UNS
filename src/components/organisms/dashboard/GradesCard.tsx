/*
-----------------------------------------
nama file: [ GradesCard.tsx ]
fungsi [ Kartu nilai di Dashboard Akun: nilai tiap item penilaian divisi Pilihan 1, hanya muncul bila admin mengaktifkan transparansi nilai ]
-----------------------------------------------
*/

"use client";

import React, { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { supabase } from "@/src/services";

interface Grades {
  division: string | null;
  items: { title: string; score: number | null }[];
}

/** Nilai calon anggota; RPC mengembalikan null selama transparansi nilai belum diaktifkan admin. */
export const GradesCard: React.FC<{ emptyText?: string }> = ({ emptyText }) => {
  const [grades, setGrades] = useState<Grades | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.rpc("get_my_grades").then(({ data }) => {
      if (!active) return;
      if (data) setGrades(data as Grades);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!grades) {
    return emptyText && loaded ? (
      <div className="bg-white dark:bg-[#18191e] border border-[#e4e4e7] dark:border-zinc-800 rounded-xl shadow-xs p-4 sm:p-6">
        <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Nilai Penilaian</p>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{emptyText}</p>
      </div>
    ) : null;
  }

  const scores = grades.items.map((i) => i.score).filter((s): s is number => typeof s === "number");
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;

  return (
    <div className="bg-white dark:bg-[#18191e] border border-[#e4e4e7] dark:border-zinc-800 rounded-xl shadow-xs p-4 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <ClipboardCheck className="w-5 h-5 text-[#B22234] mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Nilai Penilaian</p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {grades.division ? `Divisi ${grades.division}` : "Divisi Pilihan 1"}
            </p>
          </div>
        </div>
        {avg !== null && (
          <span className="text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
            Rata-rata {avg.toFixed(1)}
          </span>
        )}
      </div>

      {grades.items.length === 0 ? (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Belum ada item penilaian.</p>
      ) : (
        <ul className="space-y-2">
          {grades.items.map((item, i) => (
            <li
              key={`${item.title}-${i}`}
              className="flex items-center justify-between gap-2 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs"
            >
              <p className="font-semibold text-zinc-900 dark:text-zinc-100 break-words min-w-0">{item.title}</p>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0 tabular-nums">
                {item.score === null ? "–" : Number(item.score).toFixed(item.score % 1 ? 1 : 0)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
