import type { Metadata } from "next";
import { Suspense } from "react";
// Sisa OPREC: dashboard pendaftar (dinonaktifkan selama portal anggota dipakai)
// import { DashboardTemplate } from "@/src/components/templates";
import { MemberDashboardTemplate } from "@/src/components/templates";

export const metadata: Metadata = {
  title: "Dashboard Anggota | Robotika Universitas Sebelas Maret",
  description: "Dashboard anggota UKM Robotika Universitas Sebelas Maret: uang kas, jadwal, presensi, pengumuman, dan ruang sekre.",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      {/* <DashboardTemplate /> */}
      <MemberDashboardTemplate />
    </Suspense>
  );
}
