"use client";

import { useSession } from "next-auth/react";

export default function Topbar() {
  const { data: session } = useSession();

  // Ambil data nama dan role dari sesi aktif
  const userName = session?.user?.name || "User";
  const userRole = session?.user?.role || "STAFF";

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 relative z-10">
      {/* Sisi Kiri: Informasi sapaan & Badge Role */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">
          Welcome back, <strong className="text-slate-900">{userName}</strong>!
        </span>
        <span className="bg-[#477568]/15 text-[#477568] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-[#477568]/30">
  {userRole}
</span>
      </div>

      {/* Sisi Kanan disosongkan karena ikon notifikasi sudah dihapus */}
      <div></div>
    </header>
  );
}