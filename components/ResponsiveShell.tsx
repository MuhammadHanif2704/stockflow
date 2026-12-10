"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

interface ResponsiveShellProps {
  sidebar: React.ReactNode;
  topbar: React.ReactNode;
  children: React.ReactNode;
}

export default function ResponsiveShell({
  sidebar,
  topbar,
  children,
}: ResponsiveShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Otomatis tutup menu saat user memilih halaman di HP
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Desktop: tampil permanen hanya di layar >= 768px */}
      <div className="hidden md:flex md:shrink-0 h-full">
        {sidebar}
      </div>

      {/* Sidebar Mobile Drawer: muncul saat tombol hamburger diklik */}
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 flex h-full">
            {sidebar}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
              className="self-start m-3 p-2 rounded-lg bg-white/90 text-slate-800 shadow-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Area Topbar & Konten Utama */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <div className="flex items-center bg-white">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            className="p-2.5 ml-3 text-slate-700 rounded-lg hover:bg-slate-100 md:hidden shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1 min-w-0">
            {topbar}
          </div>
        </div>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}