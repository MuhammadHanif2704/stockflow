"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Fungsi untuk menambah kategori baru
export async function addCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  await prisma.category.create({
    data: {
      name: name,
      description: description,
    },
  });

  revalidatePath("/categories");
  revalidatePath("/products"); // Refresh juga halaman products supaya dropdown terupdate
}

// Fungsi untuk menghapus kategori
export async function deleteCategory(id: number) {
  await prisma.category.delete({
    where: { id: id },
  });

  revalidatePath("/categories");
}

// Fungsi untuk mengupdate kategori yang sudah ada
export async function updateCategory(id: number, formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  await prisma.category.update({
    where: { id: id },
    data: {
      name: name,
      description: description,
    },
  });

  revalidatePath("/categories");
  revalidatePath("/products"); // Refresh produk juga karena nama kategori tampil di tabel produk
}