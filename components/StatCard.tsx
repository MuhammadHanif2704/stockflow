import { ReactNode } from "react";

// Di TypeScript, kita mendefinisikan "props" (data yang diterima komponen ini)
interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;    // Bersifat opsional (ada tanda '?')
  trendUp?: boolean; // Bersifat opsional
}

export default function StatCard({ title, value, icon, trend, trendUp }: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
        </div>
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
          {icon}
        </div>
      </div>
      
      {/* Jika ada data trend, tampilkan di bawah */}
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
          <span className="text-slate-400 ml-2">from last month</span>
        </div>
      )}
    </div>
  );
}