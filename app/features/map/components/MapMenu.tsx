"use client";

import { Menu } from "lucide-react";

interface Props {
   onClick: () => void;
}

export default function MapMenu({ onClick }: Props) {
   return (
      <button
         aria-label="menu button"
         onClick={onClick}
         className="absolute top-5 left-5 z-1000 bg-white rounded-lg shadow-lg p-3 hover:bg-gray-100">
         <Menu size={22} />
      </button>
   );
}
