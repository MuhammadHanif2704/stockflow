import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menjalankan Seeding Database (Safe Mode)...')

  // 1. Gunakan UPSERT untuk Admin. 
  // Logika: Cari email admin. Jika ada, jangan ubah apa-apa (update: {}). Jika tidak ada, buat baru.
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@stockflow.com' },
    update: {}, 
    create: {
      name: 'Super Administrator',
      email: 'admin@stockflow.com',
      password: hashedPassword,
      role: 'ADMIN',
      isActive: true,
    },
  })
  console.log('✅ Akun Admin dipastikan aman.')

  const hashedStaffPassword = await bcrypt.hash('staff123', 10)
  await prisma.user.upsert({
    where: { email: 'staff@stockflow.com' },
    update: {}, 
    create: {
      name: 'Staff Gudang',
      email: 'staff@stockflow.com',
      password: hashedStaffPassword,
      role: 'STAFF', // Perhatikan role-nya adalah STAFF
      isActive: true,
    },
  })
  console.log('✅ Akun Staff dipastikan aman.')

  // 2. Gunakan UPSERT untuk Kategori (agar tidak duplikat jika dieksekusi ulang)
  const catElektronik = await prisma.category.upsert({
    where: { name: 'Elektronik' },
    update: {},
    create: { name: 'Elektronik', description: 'Perangkat elektronik dan gadget' },
  })

  const catOffice = await prisma.category.upsert({
    where: { name: 'Peralatan Kantor' },
    update: {},
    create: { name: 'Peralatan Kantor', description: 'Perlengkapan tulis dan kerja kantor' },
  })

  const catFurniture = await prisma.category.upsert({
    where: { name: 'Furniture' },
    update: {},
    create: { name: 'Furniture', description: 'Perabotan meja dan kursi ruangan' },
  })

  console.log('✅ Data kategori dipastikan aman.')

  // 3. Gunakan CREATE MANY dengan skipDuplicates untuk Produk dummy awal
  // Ini memastikan jika SKU sudah ada, Prisma tidak akan error dan tidak menimpanya
  await prisma.product.createMany({
    skipDuplicates: true,
    data: [
      { sku: 'ELC-001', name: 'Logitech Wireless Mouse', price: 250000, stock: 15, minStock: 5, categoryId: catElektronik.id },
      { sku: 'ELC-002', name: 'Mechanical Keyboard RGB', price: 650000, stock: 3, minStock: 5, categoryId: catElektronik.id },
      { sku: 'ELC-003', name: 'Monitor Gaming 24 Inch', price: 2100000, stock: 8, minStock: 2, categoryId: catElektronik.id },
      { sku: 'OFF-001', name: 'Kertas HVS A4 (1 Rim)', price: 55000, stock: 25, minStock: 10, categoryId: catOffice.id },
      { sku: 'OFF-002', name: 'Pulpen Hitam Standard (Box)', price: 30000, stock: 2, minStock: 5, categoryId: catOffice.id },
      { sku: 'FUR-001', name: 'Kursi Kantor Ergonomis', price: 1250000, stock: 4, minStock: 2, categoryId: catFurniture.id },
    ],
  })

  console.log('✅ Data produk dummy dipastikan aman.')
  console.log('🎉 Seeding selesai tanpa menghapus data transaksi (History)!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })