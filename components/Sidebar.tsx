"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Tag, History, LogOut, BarChart3, Truck } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

// Tambahkan penanda "adminOnly: true" pada menu Categories
const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package },
  { name: "Categories", href: "/categories", icon: Tag, adminOnly: true },
  { name: "Suppliers", href: "/suppliers", icon: Truck, adminOnly: true },
  { name: "Reports", href: "/reports", icon: BarChart3, adminOnly: true },
  { name: "History", href: "/history", icon: History },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userName = session?.user?.name || "User";
  const userEmail = session?.user?.email || "";
  const userRole = session?.user?.role || "STAFF";

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <aside className="w-64 bg-[#2E4A43] text-white flex flex-col justify-between h-screen border-r border-[#243B35]">
      {/* Bagian Atas: Logo & Menu Navigasi */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <h1 className="text-xl font-extrabold text-white tracking-wider flex items-center gap-2">
            StockFlow
          </h1>
        </div>

        <div className="p-4 space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">
            Menu
          </p>
          {navItems.map((item) => {
            if (item.adminOnly && userRole !== "ADMIN") return null;

            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  isActive
                    ? "bg-[#477568] text-white font-semibold shadow-sm border border-[#558a7b]"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-300"}`} />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bagian Bawah: Profil Pengguna & Tombol Logout */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center justify-between bg-[#243B35] border border-white/10 p-3 rounded-2xl">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[#477568] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm border border-white/20">
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{userName}</p>
              <p className="text-[10px] text-slate-300 truncate">{userEmail}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-slate-300 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-white/10 shrink-0"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}