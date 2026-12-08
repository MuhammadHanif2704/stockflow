"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createSupplier(formData: FormData) {
  const name = formData.get("name") as string;
  const contactPerson = formData.get("contactPerson") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;
  const address = formData.get("address") as string;

  if (!name) return { error: "Nama supplier wajib diisi!" };

  try {
    await prisma.supplier.create({
      data: { name, contactPerson, phone, email, address },
    });
    revalidatePath("/suppliers");
    return { success: true };
  } catch (error) {
    return { error: "Gagal menambahkan supplier. Kemungkinan nama sudah ada." };
  }
}

export async function deleteSupplier(id: number) {
  try {
    await prisma.supplier.delete({
      where: { id },
    });
    revalidatePath("/suppliers");
    return { success: true };
  } catch (error) {
    return { error: "Gagal menghapus supplier." };
  }
}