import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { unstable_noStore as noStore } from "next/cache";
import { Package, Layers, DollarSign, AlertTriangle, ArrowUpRight, ArrowDownLeft } from "lucide-react";

export default async function DashboardPage() {
  noStore();
  const session = await getServerSession(authOptions);
  const userName = session?.user?.name || "User";
  const userRole = session?.user?.role || "STAFF";

  // 1. Tarik data statistik persis seperti aslinya
  const totalProducts = await prisma.product.count();
  const totalCategories = await prisma.category.count();
  
  const allProducts = await prisma.product.findMany({
    include: { category: true }
  });
  
  const totalInventoryValue = allProducts.reduce((acc, p) => acc + (p.price * p.stock), 0);
  const lowStockProducts = allProducts.filter(p => p.stock <= p.minStock);
  const lowStockCount = lowStockProducts.length;

  // Hitung distribusi stok per kategori untuk grafik
  const categories = await prisma.category.findMany({
    include: { products: true }
  });

  const categoryChartData = categories.map(cat => ({
    name: cat.name,
    totalStock: cat.products.reduce((acc, p) => acc + p.stock, 0)
  })).sort((a, b) => b.totalStock - a.totalStock);

  const maxStockValue = Math.max(...categoryChartData.map(c => c.totalStock), 10);

  // Ambil aktivitas stok / history terbaru
  const recentMovements = await prisma.stockMovement.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { product: true }
  });

  // Format Tanggal Hari Ini ala Enterprise
  const currentDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="p-8 space-y-8 bg-[#F4F3EE] min-h-screen text-[#303A36] font-sans">
      
      {/* 1. DASHBOARD HEADER (Selaras dengan Industrial Enterprise) */}
<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-[#DCE3DE] shadow-sm">
  <div>
    <div className="flex items-center gap-2 mb-1.5">
      <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-wider uppercase bg-[#477568]/10 text-[#477568] border border-[#477568]/20">
        {userRole}
      </span>
      <span className="text-[#9AA39D] text-xs">• {currentDate}</span>
    </div>
    <h1 className="text-2xl font-bold tracking-tight text-[#303A36]">
      Dashboard Overview
    </h1>
    <p className="text-[#758078] text-sm mt-0.5">
      Welcome back, <span className="font-semibold text-[#303A36]">{userName}!</span> Here is the real-time summary of your inventory.
    </p>
  </div>
</div>

      {/* 2. STATISTICS CARDS (Swiss Modernist Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Products */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3DE] shadow-sm flex flex-col justify-between hover:border-[#477568]/50 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">TOTAL PRODUCTS</span>
            <div className="w-9 h-9 rounded-lg bg-[#F4F3EE] text-[#477568] flex items-center justify-center border border-[#DCE3DE]">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-[#303A36] tracking-tight">{totalProducts}</h3>
            <p className="text-xs text-[#477568] font-medium mt-1">Active in inventory</p>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3DE] shadow-sm flex flex-col justify-between hover:border-[#477568]/50 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">CATEGORIES</span>
            <div className="w-9 h-9 rounded-lg bg-[#F4F3EE] text-[#477568] flex items-center justify-center border border-[#DCE3DE]">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-[#303A36] tracking-tight">{totalCategories}</h3>
            <p className="text-xs text-[#758078] font-medium mt-1">Product groups</p>
          </div>
        </div>

        {/* Inventory Value */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3DE] shadow-sm flex flex-col justify-between hover:border-[#477568]/50 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">INVENTORY VALUE</span>
            <div className="w-9 h-9 rounded-lg bg-[#F4F3EE] text-[#477568] flex items-center justify-center border border-[#DCE3DE]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#303A36] tracking-tight">
              Rp {totalInventoryValue.toLocaleString("id-ID")}
            </h3>
            <p className="text-xs text-[#758078] font-medium mt-1">Total asset worth</p>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3DE] shadow-sm flex flex-col justify-between hover:border-amber-300 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#758078]">LOW STOCK ALERTS</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-[#D5A45B] flex items-center justify-center border border-amber-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-extrabold text-[#303A36] tracking-tight">{lowStockCount}</h3>
            <p className="text-xs text-[#D5A45B] font-semibold mt-1">Requires attention</p>
          </div>
        </div>

      </div>

      {/* 3. CHARTS & DATA VISUALIZATION (Stock Distribution by Category) */}
      <div className="bg-white rounded-xl border border-[#DCE3DE] shadow-sm p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#DCE3DE]">
          <div>
            <h3 className="text-base font-bold text-[#303A36]">Stock Distribution by Category</h3>
            <p className="text-[#758078] text-xs mt-0.5">Overview of total product stock per category.</p>
          </div>
          <span className="text-xs font-medium text-[#758078] bg-[#F4F3EE] px-3 py-1 rounded border border-[#DCE3DE]">
            Real-time Metrics
          </span>
        </div>

        {categoryChartData.length === 0 ? (
          <div className="py-12 text-center text-[#9AA39D] text-xs">Belum ada data kategori atau produk dalam database.</div>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="h-52 flex items-end gap-6 border-b border-[#DCE3DE] pb-3 px-4">
              {categoryChartData.map((cat, idx) => {
                const heightPercentage = Math.round((cat.totalStock / (maxStockValue || 1)) * 100);
                const barColor = idx === 0 ? "bg-[#477568]" : "bg-[#303A36]/80 hover:bg-[#303A36]";
                return (
                  <div key={cat.name} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <span className="text-[11px] font-bold text-[#303A36] mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {cat.totalStock} unit
                    </span>
                    <div 
                      style={{ height: `${Math.max(heightPercentage, 10)}%` }}
                      className={`w-full max-w-[90px] ${barColor} rounded-t transition-all duration-300 shadow-sm`}
                    ></div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-around px-4 text-xs font-bold text-[#303A36]">
              {categoryChartData.map((cat) => (
                <span key={cat.name} className="truncate max-w-[140px] text-center" title={cat.name}>
                  {cat.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. LOW STOCK WARNING SECTION */}
      <div className="bg-white rounded-xl border border-[#DCE3DE] shadow-sm p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#DCE3DE]">
          <div>
            <h3 className="text-base font-bold text-[#303A36]">Low Stock Warning</h3>
            <p className="text-[#758078] text-xs mt-0.5">Products that have reached or dropped below minimum stock levels.</p>
          </div>
          <a href="/products" className="text-xs font-semibold text-[#477568] hover:underline flex items-center gap-1">
            View all products →
          </a>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="py-6 text-center text-[#758078] text-xs bg-[#F4F3EE] rounded-lg border border-[#DCE3DE]">
            ✓ Seluruh stok produk saat ini berada di atas batas minimum aman.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockProducts.map((p) => (
              <div key={p.id} className="p-4 rounded-lg border border-amber-200 bg-amber-50/30 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#303A36]">{p.name}</h4>
                  <p className="text-xs text-[#758078] mt-0.5">Min Limit: <span className="font-semibold">{p.minStock}</span></p>
                </div>
                <span className="px-2.5 py-1 bg-[#D5A45B]/15 text-[#9a702b] rounded text-xs font-bold border border-[#D5A45B]/30">
                  Stok: {p.stock}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. TABEL PERGERAKAN STOK TERAKHIR */}
      <div className="bg-white rounded-xl border border-[#DCE3DE] shadow-sm p-6">
        <div className="mb-6 pb-4 border-b border-[#DCE3DE]">
          <h3 className="text-base font-bold text-[#303A36]">Pergerakan Stok Terakhir</h3>
          <p className="text-[#758078] text-xs mt-0.5">Catatan audit riwayat barang masuk dan keluar gudang secara real-time.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] font-bold text-[#758078] bg-[#F4F3EE] uppercase tracking-wider border-b border-[#DCE3DE]">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Produk</th>
                <th className="px-4 py-3">Tipe Transaksi</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3 rounded-r-lg">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3DE]">
              {recentMovements.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#9AA39D] text-xs">
                    Belum ada riwayat pergerakan stok tercatat.
                  </td>
                </tr>
              ) : (
                recentMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F4F3EE]/60 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-[#303A36]">
                      {m.product?.name || "Produk Telah Dihapus"}
                    </td>
                    <td className="px-4 py-3.5">
                      {m.type === "IN" ? (
                        <span className="inline-flex items-center gap-1 text-[#477568] bg-[#477568]/10 px-2.5 py-0.5 rounded text-xs font-semibold border border-[#477568]/20">
                          <ArrowDownLeft className="w-3 h-3" /> IN (Masuk)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#b35446] bg-red-50 px-2.5 py-0.5 rounded text-xs font-semibold border border-red-200">
                          <ArrowUpRight className="w-3 h-3" /> OUT (Keluar)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#303A36]">
                      {m.type === "IN" ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="px-4 py-3.5 text-[#758078] text-xs">
                      {new Date(m.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}