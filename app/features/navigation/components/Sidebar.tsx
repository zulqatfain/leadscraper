"use client";

import Link from "next/link";

export default function Sidebar() {
   return (
      <aside className="w-64 border-r border-gray-800 bg-gray-950 text-white">
         <div className="p-6 text-xl font-bold">LeadScraper</div>

         <nav className="flex flex-col gap-1 px-3">
            <Link
               href="/map"
               className="rounded-md px-3 py-2 hover:bg-gray-800">
               🗺️ Map
            </Link>

            <Link
               href="/dashboard/jobs"
               className="rounded-md px-3 py-2 hover:bg-gray-800">
               📋 Jobs
            </Link>

            <Link
               href="/dashboard/leads"
               className="rounded-md px-3 py-2 hover:bg-gray-800">
               🏢 Leads
            </Link>

            <Link
               href="/dashboard/search"
               className="rounded-md px-3 py-2 hover:bg-gray-800">
               🔍 Search
            </Link>
         </nav>
      </aside>
   );
}
