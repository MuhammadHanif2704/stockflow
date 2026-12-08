/*
  Warnings:

  - You are about to drop the column `userId` on the `stockmovement` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `stockmovement` DROP FOREIGN KEY `StockMovement_userId_fkey`;

-- AlterTable
ALTER TABLE `stockmovement` DROP COLUMN `userId`;
