/*
-----------------------------------------
nama file: [ AnnouncementListCard.tsx ]
fungsi [ Daftar pengumuman terbaru dari admin (sumber sama dengan lonceng notifikasi) di dashboard anggota ]
-----------------------------------------------
*/

"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Megaphone } from "lucide-react";
import { ApplicantNotification, getMyNotifications } from "@/src/services";
import { CARD_CLASS, CardHeader, formatDateTime } from "./memberUi";

export const AnnouncementListCard: React.FC = () => {
  const [items, setItems] = useState<ApplicantNotification[] | null>(null);

  useEffect(() => {
    let active = true;
    getMyNotifications(5).then(({ data }) => active && setItems(data.items));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={`${CARD_CLASS} space-y-4`}>
      <CardHeader icon={<Megaphone className="w-5 h-5" />} title="Pengumuman" />
      {items && items.length === 0 && <p className="text-xs text-zinc-500 dark:text-zinc-400">Belum ada pengumuman.</p>}
      <ul className="space-y-3">
        {(items || []).map((n) => (
          <li key={n.id} className="border-l-2 border-[#B22234] pl-3 space-y-1">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{n.title}</p>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 whitespace-pre-line">{n.body}</p>
            <p className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-2">
              {formatDateTime(n.created_at)}
              {n.link_url && (
                <a
                  href={n.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#B22234] dark:text-[#ff6b7d] hover:underline"
                >
                  Buka tautan <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};
