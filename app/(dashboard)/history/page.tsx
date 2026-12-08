import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { ArrowDownRight, ArrowUpRight, FileText, Download } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import DateFilter from "@/components/DateFilter";
import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache"; // 1. Import noStore

interface HistoryPageProps {
  searchParams: Promise<{ search?: string; date?: string }>;
}

async function HistoryTableContent({ searchParams }: HistoryPageProps) {
  noStore();
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const dateQuery = resolvedParams.date || ""; 
  
  const searchNumber = parseInt(searchQuery);
  const isSearchNumber = !isNaN(searchNumber);

  let dateFilter = {};
  if (dateQuery) {
    const startDate = new Date(dateQuery);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    dateFilter = {
      createdAt: {
        gte: startDate,
        lt: endDate,
      },
    };
  }

  const movements = await prisma.stockMovement.findMany({
    where: {
      AND: [
        searchQuery
          ? {
              OR: [
                { product: { name: { contains: searchQuery } } },
                { product: { sku: { contains: searchQuery } } },
                { note: { contains: searchQuery } },
                ...(isSearchNumber ? [{ quantity: searchNumber }] : []),
              ],
            }
          : {},
        dateFilter,
      ],
    },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
          <tr>
            <th className="px-6 py-4 font-medium">Date & Time</th>
            <th className="px-6 py-4 font-medium">Product</th>
            <th className="px-6 py-4 font-medium">Type</th>
            <th className="px-6 py-4 font-medium">Qty</th>
            <th className="px-6 py-4 font-medium">Note</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {movements.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                Tidak ada riwayat yang cocok dengan pencarian.
              </td>
            </tr>
          ) : (
            movements.map((movement) => (
              <tr key={movement.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(movement.createdAt)}
                </td>
                <td className="px-6 py-4 font-medium text-slate-900">
                  {movement.product.name}
                  <span className="block text-xs text-slate-500 font-normal">{movement.product.sku}</span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      movement.type === "IN" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {movement.type === "IN" ? (
                      <ArrowDownRight className="w-3 h-3" />
                    ) : (
                      <ArrowUpRight className="w-3 h-3" />
                    )}
                    {movement.type}
                  </span>
                </td>
                <td className={`px-6 py-4 font-bold ${movement.type === "IN" ? "text-emerald-600" : "text-amber-600"}`}>
                  {movement.type === "IN" ? "+" : "-"}{movement.quantity}
                </td>
                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">
                  {movement.note || "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function HistoryPage({ searchParams }: HistoryPageProps) {
  noStore(); // 2. Paksa halaman agar dinamis dan melewati error prerender
  const resolvedParams = await searchParams;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Stock History</h2>
          <p className="text-slate-500 mt-1">Audit trail of all incoming and outgoing inventory.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link 
            href={`/api/export/history?search=${resolvedParams.search || ""}&date=${resolvedParams.date || ""}`}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-sm font-semibold transition-colors shadow-sm"
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            Export CSV
          </Link>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Suspense fallback={<div className="w-72 h-10 bg-slate-100 animate-pulse rounded-lg"></div>}>
            <SearchInput placeholder="Search by product, SKU, note, or quantity..." />
          </Suspense>

          <Suspense fallback={<div className="w-40 h-10 bg-slate-100 animate-pulse rounded-lg"></div>}>
            <DateFilter />
          </Suspense>
        </div>

        <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading history...</div>}>
          <HistoryTableContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}