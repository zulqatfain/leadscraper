"use client";

import { useState, useEffect } from "react";
import { useRef } from "react";
import Map from "react-map-gl/maplibre";

import MapMenu from "./MapMenu";
import MapSidebar from "./MapSidebar";

import { BoundingBox } from "../types/bbox";
import SelectionBox from "./SelectionBox";

interface MapViewProps {
   bbox: BoundingBox;
   setBBox: React.Dispatch<React.SetStateAction<BoundingBox>>;
   activeHandle: string | null;
   setActiveHandle: React.Dispatch<React.SetStateAction<string | null>>;
}

export default function MapView({
   bbox,
   setBBox,
   activeHandle,
   setActiveHandle,
}: MapViewProps) {
   const mapRef = useRef<any>(null);

   const [menuOpen, setMenuOpen] = useState(false);

   return (
      <div className="relative h-screen w-full">
         <MapMenu onClick={() => setMenuOpen(true)} />

         <MapSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

         <Map
            ref={mapRef}
            initialViewState={{
               longitude: -80,
               latitude: 35,
               zoom: 10,
            }}
            mapStyle="https://tiles.openfreemap.org/styles/liberty"
            style={{
               width: "100%",
               height: "100%",
            }}>
            <SelectionBox mapRef={mapRef} bbox={bbox} setBBox={setBBox} />
         </Map>
      </div>
   );
}
