"use client";

import { X } from "lucide-react";

interface Props {
   open: boolean;
   onClose: () => void;
}

export default function MapSidebar({ open, onClose }: Props) {
   return (
      <>
         {/* Overlay */}
         {open && (
            <div
               className="fixed inset-0 bg-black/30 z-1100"
               onClick={onClose}
            />
         )}

         {/* Sidebar */}
         <div
            className={`
          fixed top-0 left-0
          h-screen w-72
          bg-white
          shadow-xl
          z-1200
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}>
            <div className="flex items-center justify-between p-5 border-b">
               <h2 className="font-semibold text-lg">Map</h2>

               <button onClick={onClose} aria-label="close button">
                  <X size={22} />
               </button>
            </div>

            <div className="p-5 space-y-3">
               <button
                  aria-label="new search"
                  className="w-full rounded-lg border p-3 text-left hover:bg-gray-100">
                  New Search
               </button>

               <button
                  aria-label="saved area"
                  className="w-full rounded-lg border p-3 text-left hover:bg-gray-100">
                  Saved Areas
               </button>

               <button
                  aria-label="leads"
                  className="w-full rounded-lg border p-3 text-left hover:bg-gray-100">
                  Leads
               </button>

               <button
                  aria-label="settings"
                  className="w-full rounded-lg border p-3 text-left hover:bg-gray-100">
                  Settings
               </button>
            </div>
         </div>
      </>
   );
}
