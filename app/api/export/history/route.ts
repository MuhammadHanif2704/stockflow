import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  // 1. Ambil parameter pencarian dari URL
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const date = searchParams.get("date") || "";

  const searchNumber = parseInt(search);
  const isSearchNumber = !isNaN(searchNumber);

  // 2. Terapkan filter yang sama persis dengan halaman UI
  let dateFilter = {};
  if (date) {
    const startDate = new Date(date);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    dateFilter = {
      createdAt: { gte: startDate, lt: endDate },
    };
  }

  const movements = await prisma.stockMovement.findMany({
    where: {
      AND: [
        search
          ? {
              OR: [
                { product: { name: { contains: search } } },
                { product: { sku: { contains: search } } },
                { note: { contains: search } },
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

  // 3. Susun data menjadi format teks CSV
  // Header kolom (Baris pertama di Excel)
  const csvHeader = "Date,SKU,Product Name,Type,Quantity,Note\n";
  
  // Isi data (Baris-baris berikutnya)
  const csvRows = movements.map((m) => {
    // Format tanggal
    const dateStr = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    }).format(m.createdAt).replace(/,/g, ''); // Hapus koma pada tanggal agar tidak merusak CSV

    // Bungkus nama dan note dengan tanda kutip ganda agar aman jika mengandung tanda koma
    const safeName = `"${m.product.name.replace(/"/g, '""')}"`;
    const safeNote = `"${(m.note || "").replace(/"/g, '""')}"`;

    return `${dateStr},${m.product.sku},${safeName},${m.type},${m.quantity},${safeNote}`;
  });

  const csvContent = csvHeader + csvRows.join("\n");

  // 4. Kirimkan sebagai file yang bisa di-download
  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="stock_history_report.csv"', // Nama file saat terunduh
    },
  });
}