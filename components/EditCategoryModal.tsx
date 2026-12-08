"use client";

import { useState } from "react";
import { X, Edit } from "lucide-react";
import { updateCategory } from "@/actions/categoryActions";

interface Category {
  id: number;
  name: string;
  description: string | null;
}

interface EditCategoryModalProps {
  category: Category;
}

export default function EditCategoryModal({ category }: EditCategoryModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="text-slate-400 hover:text-[#477568] transition-colors"
        title="Edit Category"
      >
        <Edit className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg">Edit Category</h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form 
              action={async (formData) => {
                await updateCategory(category.id, formData);
                setIsOpen(false);
              }}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Category Name</label>
                <input 
                  type="text" 
                  name="name" 
                  defaultValue={category.name}
                  required 
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#477568]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Description</label>
                <textarea 
                  name="description" 
                  defaultValue={category.description || ""}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#477568]"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#477568] hover:bg-[#3d6358] text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
                >
                  Update Changes
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </>
  );
}