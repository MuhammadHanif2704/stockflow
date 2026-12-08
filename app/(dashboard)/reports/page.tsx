import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { unstable_noStore as noStore } from "next/cache";
import { TrendingUp, TrendingDown, DollarSign, Package } from "lucide-react";
import StockChart from "@/components/StockChart";
import ReportFilter from "@/components/ReportFilter";
import ExportCSVButton from "@/components/ExportCSVButton";

interface ReportsPageProps {
  searchParams: Promise<{ month?: string; year?: string }>;
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  noStore();
  
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  const resolvedParams = await searchParams;
  const now = new Date();
  
  const selectedMonth = resolvedParams.month ? parseInt(resolvedParams.month) - 1 : now.getMonth();
  const selectedYear = resolvedParams.year ? parseInt(resolvedParams.year) : now.getFullYear();

  const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1);
  const lastDayOfMonth = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);

  const products = await prisma.product.findMany();
  const totalAssetValue = products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);
  const totalItemsInStock = products.reduce((acc, curr) => acc + curr.stock, 0);

  const movementsFiltered = await prisma.stockMovement.findMany({
    where: { 
      createdAt: { gte: firstDayOfMonth, lte: lastDayOfMonth } 
    },
  });

  const totalStockIn = movementsFiltered
    .filter((m) => m.type === "IN")
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const totalStockOut = movementsFiltered
    .filter((m) => m.type === "OUT")
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const categories = await prisma.category.findMany({
    include: { products: true },
  });

  const chartData = categories.map((cat) => ({
    name: cat.name,
    totalStock: cat.products.reduce((acc, product) => acc + product.stock, 0),
  }));

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(number);
  };

  const currentMonthName = firstDayOfMonth.toLocaleString('id-ID', { month: 'long', year: 'numeric' });

  const reportData = {
    month: currentMonthName,
    totalAssetValue,
    totalStockIn,
    totalStockOut,
    totalItemsInStock
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Monthly Reports</h2>
          <p className="text-slate-500 mt-1">Laporan aktivitas inventaris untuk <strong className="text-[#477568]">{currentMonthName}</strong>.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <ReportFilter />
          <ExportCSVButton data={reportData} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Asset Value */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#477568]/10 text-[#477568] rounded-lg"><DollarSign className="w-5 h-5" /></div>
            <h3 className="text-sm font-semibold text-slate-500">Total Asset Value</h3>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{formatRupiah(totalAssetValue)}</p>
        </div>

        {/* Total Stock IN */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
            <h3 className="text-sm font-semibold text-slate-500">Total Stock IN</h3>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{totalStockIn} <span className="text-sm font-medium text-slate-500">units</span></p>
        </div>

        {/* Total Stock OUT */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><TrendingDown className="w-5 h-5" /></div>
            <h3 className="text-sm font-semibold text-slate-500">Total Stock OUT</h3>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{totalStockOut} <span className="text-sm font-medium text-slate-500">units</span></p>
        </div>

        {/* Total Physical Items */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#477568]/10 text-[#477568] rounded-lg"><Package className="w-5 h-5" /></div>
            <h3 className="text-sm font-semibold text-slate-500">Total Physical Items</h3>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{totalItemsInStock} <span className="text-sm font-medium text-slate-500">units</span></p>
        </div>
      </div>
      
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Stock Distribution by Category</h3>
          <p className="text-sm text-slate-500 mt-1">Overview of real-time product stock per category.</p>
        </div>
        
        <StockChart data={chartData} />
      </div>
    </div>
  );
}