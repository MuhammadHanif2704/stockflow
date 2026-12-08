import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "StockFlow - Inventory System",
  description: "Manage your inventory efficiently",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased text-slate-800 bg-slate-50">
        {/* Tidak boleh ada Sidebar dan Topbar di file ini */}
        {children}
      </body>
    </html>
  );
}