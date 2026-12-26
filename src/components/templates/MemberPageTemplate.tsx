/*
-----------------------------------------
nama file: [ MemberPageTemplate.tsx ]
fungsi [ Template halaman khusus anggota (dashboard, peminjaman): memuat sesi & profil anggota, menampilkan kartu login (SSO / email admin), pesan "khusus anggota" bagi yang belum diterima, lalu merender isi halaman ]
-----------------------------------------------
*/

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, LogIn, ShieldAlert } from "lucide-react";
import { Container, ThemeToggle } from "../atoms";
import { NavUserMenu } from "../molecules";
// Sisa OPREC: import { NonSsoLoginOption } from "../molecules";
import {
  GoogleAuthUser,
  MemberProfile,
  getAuthenticatedUser,
  getMemberProfile,
  signInWithGoogle,
  signOutUser,
  supabase,
} from "@/src/services";
import { CARD_CLASS, PRIMARY_BUTTON_CLASS } from "../organisms/member/memberUi";
import { MemberDashboard } from "../organisms/member/MemberDashboard";
import { LoanRequestPanel } from "../organisms/member/LoanRequestPanel";

interface MemberPageTemplateProps {
  title: string;
  /** Path halaman ini, tujuan kembali setelah login */
  path: string;
  backHref?: string;
  backLabel?: string;
  /** false = pendaftar non-anggota juga boleh membuka (isi dibatasi oleh halaman itu sendiri) */
  membersOnly?: boolean;
  children: (ctx: { user: GoogleAuthUser; profile: MemberProfile }) => React.ReactNode;
}

const Notice: React.FC<{ icon: React.ReactNode; title: string; children?: React.ReactNode; message: string }> = ({
  icon,
  title,
  message,
  children,
}) => (
  <div className={`${CARD_CLASS} max-w-xl mx-auto text-center flex flex-col items-center gap-4 py-10`}>
    {icon}
    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{title}</h2>
    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-md leading-relaxed">{message}</p>
    {children}
  </div>
);

export const MemberPageTemplate: React.FC<MemberPageTemplateProps> = ({
  title,
  path,
  backHref = "/",
  backLabel = "Kembali ke Beranda",
  membersOnly = true,
  children,
}) => {
  const [user, setUser] = useState<GoogleAuthUser | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const loadedUserId = useRef<string | null>(null);

  const load = useCallback(
    () =>
      getAuthenticatedUser().then(async (u) => {
        loadedUserId.current = u?.id ?? null;
        setUser(u);
        setProfile(u ? await getMemberProfile() : null);
        setLoading(false);
      }),
    []
  );

  useEffect(() => {
    let mounted = true;
    void load();
    // SIGNED_IN juga terpicu saat tab kembali aktif; muat ulang hanya bila akunnya berganti
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "SIGNED_OUT") {
        setUser(null);
        setProfile(null);
      } else if (event === "SIGNED_IN" && session?.user.id !== loadedUserId.current) {
        void load();
      }
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [load]);

  const handleLogout = async () => {
    await signOutUser();
    setUser(null);
    setProfile(null);
  };

  let content: React.ReactNode;
  if (loading) {
    content = (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" aria-label="Memuat" />
      </div>
    );
  } else if (!user) {
    content = (
      <Notice
        icon={<LogIn className="w-12 h-12 text-zinc-700 dark:text-zinc-300" />}
        title="Masuk sebagai Anggota"
        message="Masuk dengan akun Google yang dipakai saat mendaftar OPREC (SSO maupun Gmail). Akun yang belum pernah mendaftar tidak dapat masuk."
      >
        <button
          type="button"
          onClick={() => {
            setLoggingIn(true);
            // Pemilih akun bebas (SSO/Gmail); yang tidak pernah mendaftar ditolak gerbang login global
            void signInWithGoogle(path, { nonSso: true });
          }}
          disabled={loggingIn}
          className={PRIMARY_BUTTON_CLASS}
        >
          <LogIn className="w-4 h-4" />
          <span>{loggingIn ? "Menghubungkan..." : "Masuk dengan Google"}</span>
        </button>
        {/* Sisa OPREC: tautan khusus akun non-SSO (sekarang tombol di atas sudah bebas memilih akun)
        <NonSsoLoginOption redirectTo={path} />
        */}
      </Notice>
    );
  } else if (!profile?.is_member && (membersOnly || !profile?.applicant_id)) {
    content = (
      <Notice
        icon={<ShieldAlert className="w-12 h-12 text-amber-600 dark:text-amber-400" />}
        title="Khusus Anggota"
        message="Halaman ini hanya untuk anggota UKM Robotika UNS dan admin. Akun Anda belum terdaftar sebagai anggota."
      />
    );
  } else {
    content = children({ user, profile: profile! });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F8] dark:bg-[#121316] text-[#18181b] dark:text-[#f4f4f5] transition-colors duration-200">
      <main className="flex-1 py-4 sm:py-8 lg:py-12">
        <Container size="lg">
          <div className="max-w-3xl lg:max-w-6xl mx-auto space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors py-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{backLabel}</span>
              </Link>
              <div className="flex items-center gap-2.5">
                {user && <NavUserMenu user={user} onLogout={handleLogout} />}
                <ThemeToggle />
              </div>
            </div>
            <h1 className="sr-only">{title}</h1>
            {content}
          </div>
        </Container>
      </main>
    </div>
  );
};

export const MemberDashboardTemplate: React.FC = () => (
  <MemberPageTemplate title="Dashboard Anggota Robotika UNS" path="/dashboard" membersOnly={false}>
    {({ user, profile }) => <MemberDashboard user={user} profile={profile} />}
  </MemberPageTemplate>
);

export const LoanTemplate: React.FC = () => (
  <MemberPageTemplate title="Peminjaman Ruang & Barang" path="/peminjaman" backHref="/dashboard" backLabel="Kembali ke Dashboard">
    {({ user, profile }) => (
      <LoanRequestPanel requesterName={profile.full_name || profile.admin_name || user.fullName || user.email || "Anggota"} />
    )}
  </MemberPageTemplate>
);
