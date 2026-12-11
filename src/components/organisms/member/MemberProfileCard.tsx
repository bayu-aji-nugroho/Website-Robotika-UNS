/*
-----------------------------------------
nama file: [ MemberProfileCard.tsx ]
fungsi [ Data diri anggota di Dashboard Anggota (hasil penyesuaian dashboard pendaftar lama): identitas mahasiswa, divisi diterima, dan tombol grup WhatsApp anggota ]
-----------------------------------------------
*/

"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, UserRound } from "lucide-react";
import { WhatsAppIcon } from "@/src/components/atoms";
import { MEMBER_WA_GROUP_URL } from "@/data/registration";
import { SupabaseRegistrationRecord, getRegistrationProgress, resolveFacultyName } from "@/src/services";
import { CARD_CLASS, CardHeader } from "./memberUi";

const Item: React.FC<{ label: string; value?: string | null; mono?: boolean }> = ({ label, value, mono }) => (
  <div className="min-w-0">
    <dt className="text-zinc-500 dark:text-zinc-400 text-xs">{label}</dt>
    <dd className={`font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 break-words ${mono ? "font-mono" : ""}`}>{value || "-"}</dd>
  </div>
);

export const MemberProfileCard: React.FC<{ division: string | null; showGroup?: boolean }> = ({ division, showGroup = true }) => {
  const [record, setRecord] = useState<SupabaseRegistrationRecord | null>(null);

  useEffect(() => {
    let active = true;
    getRegistrationProgress().then((p) => active && setRecord(p.record ?? null));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={`${CARD_CLASS} space-y-4`}>
      <CardHeader icon={<UserRound className="w-5 h-5" />} title={showGroup ? "Data Diri Anggota" : "Data Diri"} />
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs sm:text-sm">
        <Item label="Nama Lengkap" value={record?.full_name} />
        <Item label="NIM" value={record?.nim} mono />
        <Item label="Fakultas" value={record ? resolveFacultyName(record.fakultas, record.prodi) : null} />
        <Item label="Program Studi" value={record?.prodi} />
        <Item label="Angkatan" value={record?.angkatan} />
        <Item label="Nomor WhatsApp" value={record?.whatsapp} mono />
        <Item label="Divisi" value={division} />
      </dl>
      {showGroup && (
      <a
        href={MEMBER_WA_GROUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs min-h-[44px]"
      >
        <WhatsAppIcon className="w-4 h-4" />
        <span>Grup WhatsApp Anggota Robotika</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
      )}
    </section>
  );
};
