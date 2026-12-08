"use client";

import { Download } from "lucide-react";

interface ExportProps {
  data: {
    month: string;
    totalAssetValue: number;
    totalStockIn: number;
    totalStockOut: number;
    totalItemsInStock: number;
  };
}

export default function ExportCSVButton({ data }: ExportProps) {
  const handleExport = () => {
    // 1. Buat Header Kolom CSV
    const headers = ["Bulan Laporan", "Total Nilai Aset (Rp)", "Barang Masuk (Units)", "Barang Keluar (Units)", "Sisa Stok Gudang (Units)"];

    // 2. Masukkan Datanya
    const row = [
      data.month,
      data.totalAssetValue,
      data.totalStockIn,
      data.totalStockOut,
      data.totalItemsInStock
    ];

    // 3. Gabungkan jadi format CSV (dipisahkan koma)
    const csvContent = [headers.join(","), row.join(",")].join("\n");

    // 4. Perintah browser untuk mengunduh file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    link.href = url;
    link.setAttribute("download", `Laporan_StockFlow_${data.month.replace(" ", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleExport}
      className="bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
    >
      <Download className="w-4 h-4" />
      Export to CSV
    </button>
  );
}