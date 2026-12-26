/*
-----------------------------------------
nama file: [ ClosedLoginNotice.tsx ]
fungsi [ Layar penuh "Error 1103-U23" (gaya halaman 404) saat login ditolak karena akun bukan anggota, admin, atau email whitelist (selama OPREC ditutup) ]
-----------------------------------------------
*/

"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import { Container } from "@/src/components/atoms";
import { clearClosedRejection, getClosedRejectedEmail, subscribeClosedRejection } from "@/src/services";

export const ClosedLoginNotice: React.FC = () => {
  const email = useSyncExternalStore(subscribeClosedRejection, getClosedRejectedEmail, () => null);

  if (!email) return null;

  return (
    <div
      role="alert"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#f7fafd] dark:bg-[#121316] text-[#102e4a] dark:text-[#f4f4f5] print:hidden"
    >
      <Container size="md">
        <div className="max-w-md mx-auto text-center space-y-5 sm:space-y-6">
          <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
            Error 1103-U23
          </h1>
          <p className="font-mono text-sm sm:text-base italic text-zinc-600 dark:text-zinc-400">
            if you see this, please contact admin.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              onClick={clearClosedRejection}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#B22234] hover:bg-[#8B0000] dark:bg-[#C52233] dark:hover:bg-[#B22234] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};
