"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addStockMovement(formData: FormData) {
  const productId = Number(formData.get("productId"));
  const type = formData.get("type") as "IN" | "OUT";
  const quantity = Number(formData.get("quantity"));
  const note = formData.get("note") as string;

  if (quantity <= 0) {
    throw new Error("Jumlah barang harus lebih dari 0");
  }

  try {
    // Membuka blok "Transaction" agar data selalu konsisten
    await prisma.$transaction(async (tx) => {
      // 1. Cek stok produk saat ini
      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new Error("Produk tidak ditemukan");
      }

      // 2. Perlindungan: Cegah stok menjadi negatif saat barang keluar
      if (type === "OUT" && product.stock < quantity) {
        throw new Error(`Gagal! Stok tidak cukup. Sisa stok saat ini hanya ${product.stock}`);
      }

      // 3. Catat ke tabel riwayat pergerakan stok
      await tx.stockMovement.create({
        data: {
          productId: productId,
          type: type,
          quantity: quantity,
          note: note || null, // Catatan boleh kosong
        },
      });

      // 4. Update jumlah stok di tabel produk secara otomatis
      await tx.product.update({
        where: { id: productId },
        data: {
          stock: type === "IN" ? product.stock + quantity : product.stock - quantity,
        },
      });
    });

    // Refresh halaman agar tabel produk dan dashboard langsung terupdate
    revalidatePath("/products");
    revalidatePath("/");
  } catch (error: any) {
    // Lempar pesan error ke sisi Client (Frontend) jika ada masalah (misal stok kurang)
    throw new Error(error.message || "Terjadi kesalahan saat memproses transaksi stok.");
  }
}