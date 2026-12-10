import type { Metadata } from "next";
import { Suspense } from "react";
import { LoanTemplate } from "@/src/components/templates";

export const metadata: Metadata = {
  title: "Peminjaman Ruang & Barang | Robotika Universitas Sebelas Maret",
  description: "Pengajuan peminjaman ruang sekre dan barang untuk anggota UKM Robotika Universitas Sebelas Maret.",
  robots: { index: false },
};

export default function PeminjamanPage() {
  return (
    <Suspense fallback={null}>
      <LoanTemplate />
    </Suspense>
  );
}
