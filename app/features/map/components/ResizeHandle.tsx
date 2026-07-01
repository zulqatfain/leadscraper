"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { Marker } from "react-map-gl/maplibre";

export interface ResizeHandleRef {
   setPosition: (lng: number, lat: number) => void;
}

interface Props {
   lng: number;
   lat: number;
   cursor: string;
   onDrag: (lng: number, lat: number) => void;
}

const ResizeHandle = forwardRef<ResizeHandleRef, Props>(
   ({ lng, lat, cursor, onDrag }, ref) => {
      const markerRef = useRef<any>(null);

      useImperativeHandle(ref, () => ({
         setPosition(lng, lat) {
            markerRef.current?.getMarker().setLngLat([lng, lat]);
         },
      }));

      return (
         <Marker
            ref={markerRef}
            longitude={lng}
            latitude={lat}
            draggable
            onDrag={(e) => onDrag(e.lngLat.lng, e.lngLat.lat)}>
            <div
               style={{
                  width: 12,
                  height: 12,
                  background: "white",
                  border: "2px solid #2563eb",
                  borderRadius: 2,
                  cursor,
               }}
            />
         </Marker>
      );
   },
);

ResizeHandle.displayName = "ResizeHandle";

export default ResizeHandle;
