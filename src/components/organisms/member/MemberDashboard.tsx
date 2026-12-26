/*
-----------------------------------------
nama file: [ MemberDashboard.tsx ]
fungsi [ Dashboard anggota UKM (juga dipakai admin), gabungan dashboard pendaftar lama yang disesuaikan: data diri & grup WA, uang kas, jadwal & QR presensi acara, riwayat pertemuan, nilai, pengumuman, ketersediaan ruang sekre, dan pintasan ke halaman peminjaman ]
-----------------------------------------------
*/

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, DoorOpen, Megaphone, Package, QrCode, UserRound, Wallet } from "lucide-react";
import { GoogleAuthUser, MemberProfile } from "@/src/services";
import { EventTicketsCard } from "../dashboard/EventTicketsCard";
import { MeetingHistoryCard } from "../dashboard/MeetingHistoryCard";
import { GradesCard } from "../dashboard/GradesCard";
import { MemberProfileCard } from "./MemberProfileCard";
import { KasCard } from "./KasCard";
import { AnnouncementListCard } from "./AnnouncementListCard";
import { RoomScheduleCard } from "./RoomScheduleCard";
import { CARD_CLASS, CardHeader, PRIMARY_BUTTON_CLASS } from "./memberUi";

type TabKey = "pengumuman" | "presensi" | "nilai" | "kas" | "ruang" | "profil";

/** Sapaan menurut jam WIB */
function greetingFor(date: Date): { hello: string; line: string } {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hourCycle: "h23" }).format(date));
  if (hour >= 4 && hour < 11) return { hello: "Selamat pagi", line: "Bagaimana harimu? Semoga semangat dan lancar hari ini." };
  if (hour >= 11 && hour < 15) return { hello: "Selamat siang", line: "Jangan lupa istirahat dan makan siang, ya." };
  if (hour >= 15 && hour < 18) return { hello: "Selamat sore", line: "Bagaimana harimu sejauh ini? Tetap semangat!" };
  return { hello: "Selamat malam", line: "Terima kasih untuk kerja kerasmu hari ini. Jangan lupa istirahat." };
}

export const MemberDashboard: React.FC<{ user: GoogleAuthUser; profile: MemberProfile }> = ({ user, profile }) => {
  const name = profile.full_name || profile.admin_name || user.fullName;
  const isApplicantMember = Boolean(profile.applicant_id && profile.division);
  const [tab, setTab] = useState<TabKey>("pengumuman");
  // Ditetapkan sekali saat dashboard dibuka agar render tetap murni
  const [greeting] = useState(() => greetingFor(new Date()));
  // Nama depan saja agar sapaan terasa akrab (tanda seperti "[UJI]" dilewati)
  const firstName = (name || "").replace(/^\[[^\]]*\]\s*/, "").split(/\s+/)[0] || "Anggota";

  // Anggota & admin melihat semua tab (data yang tidak ada dibiarkan kosong);
  // pendaftar non-anggota hanya Pengumuman, Data Diri, dan Nilai
  const allTabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "pengumuman", label: "Pengumuman", icon: <Megaphone className="w-4 h-4" /> },
    { key: "presensi", label: "Presensi & Jadwal", icon: <QrCode className="w-4 h-4" /> },
    { key: "nilai", label: "Nilai", icon: <ClipboardCheck className="w-4 h-4" /> },
    { key: "kas", label: "Uang Kas", icon: <Wallet className="w-4 h-4" /> },
    { key: "ruang", label: "Ruang & Peminjaman", icon: <DoorOpen className="w-4 h-4" /> },
    { key: "profil", label: "Data Diri", icon: <UserRound className="w-4 h-4" /> },
  ];
  const tabs = profile.is_member ? allTabs : allTabs.filter((t) => ["pengumuman", "profil", "nilai"].includes(t.key));

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    setTab(next.key);
    document.getElementById(`tab-${next.key}`)?.focus();
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className={CARD_CLASS}>
        <p className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
          {/* Admin tanpa data pendaftaran / anggota / pendaftar non-anggota */}
          {profile.is_admin && !isApplicantMember ? "Dashboard Admin" : profile.is_member ? "Dashboard Anggota" : "Dashboard Pendaftar"}
        </p>
        <h2 className="text-lg sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight mt-1 break-words">
          {greeting.hello}, <span className="text-[#B22234] dark:text-[#ff6b7d]">{firstName}</span>
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">{greeting.line}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 break-words">
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{name}</span>
          {" · "}
          {[profile.nim, profile.division, profile.is_admin ? "Admin" : null].filter(Boolean).join(" · ") || user.email}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Menu dashboard anggota"
        // Tombol turun ke baris berikutnya bila tidak muat: semua menu terlihat tanpa digulir
        className="flex flex-wrap gap-2"
      >
        {tabs.map((t, i) => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            tabIndex={tab === t.key ? 0 : -1}
            onClick={() => setTab(t.key)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#B22234] focus-visible:ring-offset-2 ${
              tab === t.key
                ? "bg-[#B22234] border-[#B22234] text-white"
                : "bg-white dark:bg-[#18191e] border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-[#B22234] hover:text-[#B22234] dark:hover:text-[#ff6b7d]"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="space-y-3 sm:space-y-4">
        {tab === "pengumuman" && <AnnouncementListCard />}

        {tab === "presensi" && !isApplicantMember && (
          <section className={CARD_CLASS}>
            <CardHeader icon={<QrCode className="w-5 h-5" />} title="Presensi & Jadwal" subtitle="Belum ada data presensi." />
          </section>
        )}

        {tab === "presensi" && isApplicantMember && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-start">
            <div className="space-y-3 sm:space-y-4 min-w-0">
              {/* Jadwal acara + QR presensi (absensi) */}
              <EventTicketsCard name={name} nim={profile.nim} />
            </div>
            <div className="space-y-3 sm:space-y-4 min-w-0">
              <MeetingHistoryCard name={name} nim={profile.nim} />
            </div>
          </div>
        )}

        {/* Nilai (terisi hanya bila admin mengaktifkan transparansi nilai) */}
        {tab === "nilai" && <GradesCard emptyText="Nilai belum dibuka oleh admin." />}

        {tab === "kas" && <KasCard applicantId={isApplicantMember ? profile.applicant_id : null} />}

        {tab === "ruang" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 items-start">
            <section className={`${CARD_CLASS} space-y-4`}>
              <CardHeader
                icon={<Package className="w-5 h-5" />}
                title="Peminjaman Ruang & Barang"
                subtitle="Ajukan peminjaman ruang sekre atau barang sesuai Surat Edaran, lalu tunggu konfirmasi admin."
              />
              <Link href="/peminjaman" className={PRIMARY_BUTTON_CLASS}>
                <span>Ajukan Peminjaman</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </section>
            <RoomScheduleCard />
          </div>
        )}

        {/* Tanpa data pendaftaran (mis. admin), isian tampil "-" */}
        {tab === "profil" && <MemberProfileCard division={profile.division} showGroup={profile.is_member} />}
      </div>
    </div>
  );
};
