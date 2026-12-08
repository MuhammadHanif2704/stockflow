import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { unstable_noStore as noStore } from "next/cache";
import { Truck, Trash2, Phone, Mail, User, MapPin } from "lucide-react";
import { createSupplier, deleteSupplier } from "@/actions/supplierActions";

export default async function SuppliersPage() {
  noStore();
  
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  // Ambil data supplier beserta jumlah produk yang terkait dengan supplier tersebut
  const suppliers = await prisma.supplier.findMany({
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Suppliers Management</h2>
          <p className="text-slate-500 mt-1">Kelola data vendor dan pemasok barang inventaris.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* FORM TAMBAH SUPPLIER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#477568]" /> Tambah Supplier Baru
          </h3>
          
          <form action={async (formData) => {"use server"; await createSupplier(formData); }} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Nama Perusahaan / Supplier *</label>
              <input type="text" name="name" required placeholder="Cth: PT Mitra Jaya" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#477568]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Nama Kontak (Sales)</label>
              <input type="text" name="contactPerson" placeholder="Cth: Bpk. Budi" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#477568]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">No. Telepon / WhatsApp</label>
              <input type="text" name="phone" placeholder="Cth: 08123456789" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#477568]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Email</label>
              <input type="email" name="email" placeholder="Cth: info@mitrajaya.com" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#477568]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Alamat Gudang / Kantor</label>
              <textarea name="address" rows={2} placeholder="Detail alamat..." className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#477568]"></textarea>
            </div>
            <button type="submit" className="w-full bg-[#477568] hover:bg-[#3d6358] text-white font-semibold py-2.5 rounded-xl text-sm transition-colors shadow-sm mt-2">
              Simpan Data Supplier
            </button>
          </form>
        </div>

        {/* TABEL DAFTAR SUPPLIER */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden h-fit">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Daftar Pemasok Aktif</h3>
            <span className="bg-[#477568]/10 text-[#477568] text-xs font-bold px-2.5 py-1 rounded-full">{suppliers.length} Total</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 bg-white border-b border-slate-200 uppercase">
                <tr>
                  <th className="px-6 py-4">Info Supplier</th>
                  <th className="px-6 py-4">Kontak</th>
                  <th className="px-6 py-4 text-center">Produk</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                      <Truck className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                      <p>Belum ada data supplier yang ditambahkan.</p>
                    </td>
                  </tr>
                ) : (
                  suppliers.map((sup) => (
                    <tr key={sup.id} className="hover:bg-slate-50 transition-colors bg-white">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{sup.name}</p>
                        {sup.address && (
                          <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {sup.address}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 space-y-1.5">
                        {sup.contactPerson && <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-400" /> {sup.contactPerson}</p>}
                        {sup.phone && <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {sup.phone}</p>}
                        {sup.email && <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {sup.email}</p>}
                        {!sup.contactPerson && !sup.phone && !sup.email && <span className="text-slate-400 italic">Tidak ada kontak</span>}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-1 bg-[#477568]/10 text-[#477568] rounded-md text-xs font-semibold border border-[#477568]/20">
                          {sup._count.products} item
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <form action={async () => {
                          "use server";
                          await deleteSupplier(sup.id);
                        }}>
                          <button type="submit" className="text-slate-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors" title="Hapus Supplier">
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
        </div>

      </div>
    </div>
  );
}