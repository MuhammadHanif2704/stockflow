"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Fungsi Tambah Produk
export async function addProduct(formData: FormData) {
  const sku = formData.get("sku") as string;
  const name = formData.get("name") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const minStock = Number(formData.get("minStock"));
  const categoryId = Number(formData.get("categoryId"));
  
  // Tangkap supplierId, ubah jadi angka jika ada, jadikan null jika kosong
  const supplierIdRaw = formData.get("supplierId");
  const supplierId = supplierIdRaw ? Number(supplierIdRaw) : null;

  await prisma.product.create({
    data: { sku, name, price, stock, minStock, categoryId, supplierId },
  });

  revalidatePath("/products");
  revalidatePath("/suppliers"); // Update angka produk di halaman supplier
}

// Fungsi Update Produk
export async function updateProduct(id: number, formData: FormData) {
  const sku = formData.get("sku") as string;
  const name = formData.get("name") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const minStock = Number(formData.get("minStock"));
  const categoryId = Number(formData.get("categoryId"));

  const supplierIdRaw = formData.get("supplierId");
  const supplierId = supplierIdRaw ? Number(supplierIdRaw) : null;

  await prisma.product.update({
    where: { id },
    data: { sku, name, price, stock, minStock, categoryId, supplierId },
  });

  revalidatePath("/products");
  revalidatePath("/suppliers"); // Update angka produk di halaman supplier
}

// Fungsi Hapus Produk
export async function deleteProduct(id: number) {
  await prisma.product.delete({
    where: { id },
  });

  revalidatePath("/products");
  revalidatePath("/suppliers");
}