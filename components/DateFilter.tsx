"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export default function DateFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDateChange = (date: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (date) {
      params.set("date", date);
    } else {
      params.delete("date");
    }

    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  return (
    <div className="flex items-center gap-2 w-full sm:w-auto">
      <span className="text-xs font-semibold text-slate-500 uppercase">Date:</span>
      <input
        type="date"
        defaultValue={searchParams.get("date")?.toString() || ""}
        onChange={(e) => handleDateChange(e.target.value)}
        disabled={isPending}
        className={`w-full sm:w-40 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
          isPending ? "opacity-50 cursor-not-allowed" : ""
        }`}
      />
    </div>
  );
}