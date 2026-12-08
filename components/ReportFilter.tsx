"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function ReportFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Ambil nilai dari URL, jika kosong gunakan bulan dan tahun saat ini
  const currentMonth = searchParams.get("month") || (new Date().getMonth() + 1).toString();
  const currentYear = searchParams.get("year") || new Date().getFullYear().toString();

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    router.push(`?${params.toString()}`);
  };

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  
  // Buat pilihan tahun (misal: dari tahun lalu sampai tahun depan)
  const currentY = new Date().getFullYear();
  const years = [currentY - 1, currentY, currentY + 1]; 

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentMonth}
        onChange={(e) => handleFilterChange("month", e.target.value)}
        className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
      >
        {months.map((month, index) => (
          <option key={index + 1} value={index + 1}>
            {month}
          </option>
        ))}
      </select>

      <select
        value={currentYear}
        onChange={(e) => handleFilterChange("year", e.target.value)}
        className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
}