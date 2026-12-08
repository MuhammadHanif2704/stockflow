"use client";

import { useState } from "react";
import { X, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { addStockMovement } from "@/actions/movementActions";

interface Product {
  id: number;
  name: string;
  stock: number;
}

interface StockMovementModalProps {
  product: Product;
}

export default function StockMovementModal({ product }: StockMovementModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      await addStockMovement(formData);
      setIsOpen(false); // Tutup modal jika sukses
    } catch (error: any) {
      setErrorMsg(error.message); // Tampilkan pesan error (misal stok kurang)
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => {
          setIsOpen(true);
          setErrorMsg("");
        }}
        className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-md text-xs font-semibold transition-colors flex items-center gap-1"
        title="In/Out Stock"
      >
        <ArrowDownRight className="w-3 h-3 text-emerald-600" />
        <ArrowUpRight className="w-3 h-3 text-amber-600" />
        Stock
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg">Adjust Stock</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={handleSubmit} className="p-6 space-y-4">
              <input type="hidden" name="productId" value={product.id} />
              
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                <p className="text-xs text-slate-500 font-medium">Product:</p>
                <p className="font-bold text-slate-800">{product.name} <span className="font-normal text-sm text-slate-500">(Current Stock: {product.stock})</span></p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Transaction Type</label>
                  <select 
                    name="type" 
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="IN">IN (Barang Masuk)</option>
                    <option value="OUT">OUT (Barang Keluar)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Quantity</label>
                  <input 
                    type="number" 
                    name="quantity" 
                    min="1"
                    defaultValue="1"
                    required 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Note (Optional)</label>
                <input 
                  type="text" 
                  name="note" 
                  placeholder="e.g. Restock from supplier, Sold to customer..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className={`px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium shadow-sm transition-colors ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700'}`}
                >
                  {isLoading ? 'Processing...' : 'Save Transaction'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}