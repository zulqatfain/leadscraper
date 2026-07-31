"use client";

interface ToolbarProps {
   query: string;
   setQuery: (value: string) => void;

   cellSize: number;
   setCellSize: (value: number) => void;

   depth: number;
   setDepth: (value: number) => void;

   onScrape: () => void;
}

export default function Toolbar({
   query,
   setQuery,
   cellSize,
   setCellSize,
   depth,
   setDepth,
   onScrape,
}: ToolbarProps) {
   return (
      <div
         className="
         absolute
         top-4
         left-20
         right-4
         z-20
      ">
         <div
            className="
      flex items-center gap-2
      rounded-xl
      border border-gray-200
      bg-white/90
      backdrop-blur-md
      shadow-lg
      px-3
      py-2
   ">
            <input
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               placeholder="Search (e.g. cafe)"
               className="
         h-9
         w-64
         rounded-lg
         border
         px-3
         text-sm
         outline-none
         focus:border-blue-500
      "
            />

            <div className="flex items-center rounded-lg border bg-gray-50 px-3 h-9">
               <span className="mr-2 text-xs font-medium text-gray-500">
                  Cell
               </span>

               <input
                  type="number"
                  step="0.01"
                  value={cellSize}
                  onChange={(e) => setCellSize(Number(e.target.value))}
                  className="
            w-14
            bg-transparent
            text-sm
            outline-none
         "
               />
            </div>

            <div className="flex items-center rounded-lg border bg-gray-50 px-3 h-9">
               <span className="mr-2 text-xs font-medium text-gray-500">
                  Depth
               </span>

               <input
                  type="number"
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="
            w-10
            bg-transparent
            text-sm
            outline-none
         "
               />
            </div>

            <button
               onClick={onScrape}
               className="
         ml-auto
         h-9
         rounded-lg
         bg-blue-600
         px-4
         text-sm
         font-medium
         text-white
         hover:bg-blue-700
      ">
               Scrape
            </button>
         </div>
      </div>
   );
}
