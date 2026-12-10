/*
-----------------------------------------
nama file: [ NavUserMenu.tsx ]
fungsi [ Komponen molekul avatar pengguna di Navbar (hanya penanda akun, tanpa menu) beserta tombol logout yang langsung tampil di navbar. ]
-----------------------------------------------
*/

"use client";

import React, { useState } from "react";
import Image from "next/image";
import { LogOut } from "lucide-react";
import { GoogleAuthUser } from "@/src/services";

export interface NavUserMenuProps {
  user: GoogleAuthUser;
  onLogout: () => void;
  /** false = sembunyikan tombol logout (mis. menu HP sudah punya tombol Keluar) */
  showLogout?: boolean;
}

export const NavUserMenu: React.FC<NavUserMenuProps> = ({ user, onLogout, showLogout = true }) => {
  // Simpan URL yang gagal dimuat agar foto baru (akun lain) dicoba lagi tanpa effect
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const initial = (user.fullName || user.email || "U").charAt(0).toUpperCase();
  const label = [user.fullName, user.email].filter(Boolean).join(" · ") || "Akun pengguna";

  return (
    <div className="inline-flex items-center gap-2">
      <span
        title={label}
        aria-label={`Masuk sebagai ${label}`}
        role="img"
        className="relative w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0 bg-[#B22234] text-white shadow-xs"
      >
        {user.avatarUrl && failedAvatar !== user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt=""
            fill
            unoptimized
            sizes="34px"
            className="object-cover"
            referrerPolicy="no-referrer"
            onError={() => setFailedAvatar(user.avatarUrl ?? null)}
          />
        ) : (
          <span className="text-xs font-bold leading-none select-none">{initial}</span>
        )}
      </span>

      {showLogout && (
        <button
          type="button"
          onClick={onLogout}
          aria-label="Keluar (Logout)"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 rounded-md hover:bg-red-100/60 dark:hover:bg-red-950/40 transition-colors cursor-pointer min-h-[32px]"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      )}
    </div>
  );
};
