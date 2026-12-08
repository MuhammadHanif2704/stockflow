import { Suspense } from "react";
import { Search, Trash2 } from "lucide-react";
import prisma from "@/lib/prisma";
import AddProductModal from "@/components/AddProductModal";
import EditProductModal from "@/components/EditProductModal";
import { deleteProduct } from "@/actions/productActions";
import SearchInput from "@/components/SearchInput";
import CategoryFilter from "@/components/CategoryFilter";
import StockMovementModal from "@/components/StockMovementModal";
import { unstable_noStore as noStore } from "next/cache"; 
import { getServerSession } from "next-auth"; 
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; 

interface ProductsPageProps {
  searchParams: Promise<{ search?: string; category?: string }>;
}

async function ProductTableContent({ 
  searchParams, 
  isAdmin 
}: { 
  searchParams: ProductsPageProps["searchParams"];
  isAdmin: boolean;
}) {
  noStore();
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const categoryFilter = resolvedParams.category || "";

  const products = await prisma.product.findMany({
    where: {
      AND: [
        searchQuery
          ? {
              OR: [
                { name: { contains: searchQuery } },
                { sku: { contains: searchQuery } },
              ],
            }
          : {},
        categoryFilter ? { categoryId: Number(categoryFilter) } : {},
      ],
    },
    include: { 
      category: true,
      supplier: true // Tarik data supplier untuk ditampilkan
    },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.category.findMany();
  const suppliers = await prisma.supplier.findMany(); // Ambil data supplier untuk modal edit

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
          <tr>
            <th className="px-6 py-4 font-medium">SKU</th>
            <th className="px-6 py-4 font-medium">Product Name</th>
            <th className="px-6 py-4 font-medium">Category</th>
            <th className="px-6 py-4 font-medium">Supplier</th> {/* Kolom Baru */}
            <th className="px-6 py-4 font-medium">Price</th>
            <th className="px-6 py-4 font-medium">Stock</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {products.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                Tidak ada produk yang ditemukan.
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{product.sku}</td>
                <td className="px-6 py-4 text-slate-700">{product.name}</td>
                <td className="px-6 py-4 text-slate-500">{product.category.name}</td>
                <td className="px-6 py-4 text-slate-500">
                  {product.supplier ? (
                    <span className="font-medium text-slate-700">{product.supplier.name}</span>
                  ) : (
                    <span className="italic text-xs text-slate-400">Tanpa Supplier</span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-700">Rp {product.price.toLocaleString("id-ID")}</td>
                <td className="px-6 py-4 font-bold text-slate-800">{product.stock}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium 
                    ${product.stock > product.minStock ? "bg-emerald-100 text-emerald-700" : ""}
                    ${product.stock > 0 && product.stock <= product.minStock ? "bg-amber-100 text-amber-700" : ""}
                    ${product.stock === 0 ? "bg-red-100 text-red-700" : ""}
                  `}
                  >
                    {product.stock === 0 ? "Out of Stock" : product.stock <= product.minStock ? "Low Stock" : "In Stock"}
                  </span>
                </td>
                <td className="px-6 py-4 flex items-center justify-end gap-3">
                  <StockMovementModal product={product} />
                  
                  {isAdmin && (
                    <>
                      {/* Kirim props suppliers ke Edit Modal */}
                      <EditProductModal product={product} categories={categories} suppliers={suppliers} />
                      <form
                        action={async () => {
                          "use server";
                          await deleteProduct(product.id);
                        }}
                      >
                        <button type="submit" className="text-slate-400 hover:text-red-600 transition-colors" title="Delete Product">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  noStore(); 
  
  // PERBAIKAN DI SINI: Gunakan 'await' pada searchParams agar sesuai standar Next.js
  const resolvedSearchParams = await searchParams;
  
  const categories = await prisma.category.findMany();
  const suppliers = await prisma.supplier.findMany(); 

  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Products</h2>
          <p className="text-slate-500 mt-1">Manage your inventory products here.</p>
        </div>
        {isAdmin && <AddProductModal categories={categories} suppliers={suppliers} />}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Suspense fallback={<div className="w-72 h-10 bg-slate-100 animate-pulse rounded-lg"></div>}>
            <SearchInput placeholder="Search products" />
          </Suspense>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-500 uppercase">Filter:</span>
            <Suspense fallback={<div className="w-48 h-10 bg-slate-100 animate-pulse rounded-lg"></div>}>
              <CategoryFilter categories={categories} />
            </Suspense>
          </div>
        </div>

        <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading products...</div>}>
          <ProductTableContent searchParams={searchParams} isAdmin={isAdmin} />
        </Suspense>
      </div>
    </div>
  );
}