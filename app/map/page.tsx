"use client";

import { useState } from "react";

import Toolbar from "@/app/features/map/components/Toolbar";
import MapView from "@/app/features/map/components/MapView";

import type { BoundingBox } from "@/app/features/map/types/bbox";
import { runScraper } from "../lib/gosom";

export default function MapPage() {
   const [bbox, setBBox] = useState<BoundingBox>({
      south: 32.68,
      west: -80.18,
      north: 32.98,
      east: -79.78,
   });

   const [activeHandle, setActiveHandle] = useState<string | null>(null);
   const [query, setQuery] = useState("cafe");
   const [cellSize, setCellSize] = useState(0.2);
   const [depth, setDepth] = useState(8);

   const onScrape = async () => {
      await fetch("/api/scrape", {
         method: "POST",
         headers: {
            "Content-Type": "application/json",
         },
         body: JSON.stringify({
            query,
            bbox,
            cellSize,
            depth,
         }),
      });
   };

   return (
      <div className="flex h-screen flex-col">
         <Toolbar
            query={query}
            setQuery={setQuery}
            cellSize={cellSize}
            setCellSize={setCellSize}
            depth={depth}
            setDepth={setDepth}
            onScrape={onScrape}
         />

         <div className="flex-1">
            <MapView
               bbox={bbox}
               setBBox={setBBox}
               activeHandle={activeHandle}
               setActiveHandle={setActiveHandle}
            />
         </div>
      </div>
   );
}
