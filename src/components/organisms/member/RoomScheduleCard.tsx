/*
-----------------------------------------
nama file: [ RoomScheduleCard.tsx ]
fungsi [ Display ketersediaan ruang sekre 7 hari ke depan dari peminjaman ruang yang sudah disetujui admin ]
-----------------------------------------------
*/

"use client";

import React, { useEffect, useState } from "react";
import { DoorOpen } from "lucide-react";
import { RoomBooking, getRoomSchedule } from "@/src/services";
import { CARD_CLASS, CardHeader, formatDay, formatTime } from "./memberUi";

const DAYS = 7;

export const RoomScheduleCard: React.FC<{ refreshKey?: number }> = ({ refreshKey = 0 }) => {
  const [bookings, setBookings] = useState<RoomBooking[] | null>(null);
  const [now] = useState(() => new Date());

  useEffect(() => {
    let active = true;
    getRoomSchedule(now, new Date(now.getTime() + DAYS * 86_400_000)).then((b) => active && setBookings(b));
    return () => {
      active = false;
    };
  }, [now, refreshKey]);

  const inUse = bookings?.find((b) => new Date(b.start_at) <= now && new Date(b.end_at) > now);
  const byDay = new Map<string, RoomBooking[]>();
  for (const b of bookings || []) byDay.set(formatDay(b.start_at), [...(byDay.get(formatDay(b.start_at)) || []), b]);

  return (
    <section className={`${CARD_CLASS} space-y-4`}>
      <CardHeader
        icon={<DoorOpen className="w-5 h-5" />}
        title="Ketersediaan Ruang Sekre"
        subtitle={`Jadwal pemakaian ${DAYS} hari ke depan (peminjaman yang sudah disetujui). Di luar jadwal ini ruang tersedia.`}
      />
      {bookings && (
        <div
          role="status"
          className={`rounded-lg px-3.5 py-3 text-sm font-semibold ${
            inUse
              ? "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300"
              : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
          }`}
        >
          {inUse ? `Sedang dipakai sampai ${formatTime(inUse.end_at)} · ${inUse.purpose}` : "Saat ini tersedia"}
        </div>
      )}
      {bookings && bookings.length === 0 && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Belum ada jadwal pemakaian dalam {DAYS} hari ke depan.</p>
      )}
      {[...byDay.entries()].map(([day, list]) => (
        <div key={day} className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{day}</p>
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            {list.map((b) => (
              <li key={b.start_at + b.requester_name} className="px-3 py-2 text-xs flex flex-wrap gap-x-3 gap-y-0.5">
                <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatTime(b.start_at)}–{formatTime(b.end_at)}
                </span>
                <span className="text-zinc-700 dark:text-zinc-300">{b.purpose}</span>
                <span className="text-zinc-500 dark:text-zinc-400">({b.requester_name})</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
};
