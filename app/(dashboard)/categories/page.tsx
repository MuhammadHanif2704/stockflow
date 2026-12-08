import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import prisma from "@/lib/prisma";
import AddCategoryModal from "@/components/AddCategoryModal";
import EditCategoryModal from "@/components/EditCategoryModal";
import { deleteCategory } from "@/actions/categoryActions";
import SearchInput from "@/components/SearchInput";
import { unstable_noStore as noStore } from "next/cache";

interface CategoriesPageProps {
  searchParams: Promise<{ search?: string }>;
}

async function CategoryTableContent({ searchParams }: CategoriesPageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";

  const categories = await prisma.category.findMany({
    where: searchQuery
      ? {
          OR: [
            { name: { contains: searchQuery } },
            { description: { contains: searchQuery } },
          ],
        }
      : {},
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
          <tr>
            <th className="px-6 py-4 font-medium">Category Name</th>
            <th className="px-6 py-4 font-medium">Description</th>
            <th className="px-6 py-4 font-medium text-center">Total Products</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {categories.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                Tidak ada kategori yang ditemukan.
              </td>
            </tr>
          ) : (
            categories.map((category) => (
              <tr key={category.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{category.name}</td>
                <td className="px-6 py-4 text-slate-500">{category.description || "-"}</td>
                <td className="px-6 py-4 text-center">
                  <span className="bg-[#477568]/10 text-[#477568] px-3 py-1 rounded-full text-xs font-semibold">
                    {category._count.products} items
                  </span>
                </td>
                <td className="px-6 py-4 flex items-center justify-end gap-3">
                  <EditCategoryModal category={category} />
                  <form action={async () => {
                    "use server";
                    await deleteCategory(category.id);
                  }}>
                    <button type="submit" className="text-slate-400 hover:text-red-600 transition-colors" title="Delete Category">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  noStore();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Categories</h2>
          <p className="text-slate-500 mt-1">Manage your product categories here.</p>
        </div>
        <AddCategoryModal />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Suspense fallback={<div className="w-72 h-10 bg-slate-100 animate-pulse rounded-lg"></div>}>
            <SearchInput placeholder="Search categories" />
          </Suspense>
        </div>

        <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading categories...</div>}>
          <CategoryTableContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}