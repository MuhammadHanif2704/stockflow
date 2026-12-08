"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

interface Category {
  id: number;
  name: string;
}

interface CategoryFilterProps {
  categories: Category[];
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleCategoryChange = (categoryId: string) => {
    // Mengambil parameter URL yang sudah ada (misal ada pencarian teks)
    const params = new URLSearchParams(searchParams.toString());
    
    if (categoryId) {
      params.set("category", categoryId); // Tambah filter kategori
    } else {
      params.delete("category"); // Hapus filter jika "All Categories" dipilih
    }

    // Mengubah URL secara halus tanpa me-refresh seluruh halaman
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  };

  return (
    <select
      defaultValue={searchParams.get("category")?.toString() || ""}
      onChange={(e) => handleCategoryChange(e.target.value)}
      disabled={isPending}
      className={`w-full sm:w-48 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <option value="">All Categories</option>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.id.toString()}>
          {cat.name}
        </option>
      ))}
    </select>
  );
}