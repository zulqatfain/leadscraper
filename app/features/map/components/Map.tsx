"use client";

import Map from "react-map-gl/maplibre";

export default function MapView() {
   return (
      <Map
         initialViewState={{
            longitude: -80.0,
            latitude: 35.0,
            zoom: 10,
         }}
         mapStyle="https://tiles.openfreemap.org/styles/liberty"
         style={{
            width: "100%",
            height: "100%",
         }}
      />
   );
}
