"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

import type { BoundingBox } from "../types/bbox";
import { bboxToPolygon, bboxToHandlePoints } from "../utils/geojson";

interface SelectionBoxProps {
   mapRef: React.RefObject<any>;
   bbox: BoundingBox;
   setBBox: React.Dispatch<React.SetStateAction<BoundingBox>>;
}

export default function SelectionBox({
   mapRef,
   bbox,
   setBBox,
}: SelectionBoxProps) {
   const tempBBox = useRef(bbox);

   const dragging = useRef(false);

   const dragStart = useRef({
      lng: 0,
      lat: 0,
   });

   const dragStartBBox = useRef(bbox);
   const markerRef = useRef<maplibregl.Marker | null>(null);
   const dragPreviewRef = useRef<BoundingBox | null>(null);
   const handleRefs = useRef<
      Record<
         string,
         {
            marker: maplibregl.Marker;
         }
      >
   >({});

   const currentBBox = dragging.current ? tempBBox.current : bbox;

   const centerLng = (currentBBox.west + currentBBox.east) / 2;
   const centerLat = (currentBBox.south + currentBBox.north) / 2;

   function updatePolygon() {
      const map = mapRef.current?.getMap();

      if (!map) return;

      const source = map.getSource("selection-box") as
         | maplibregl.GeoJSONSource
         | undefined;

      if (!source) return;

      source.setData(bboxToPolygon(tempBBox.current));
   }

   function updateMarker() {
      if (!markerRef.current) return;

      const centerLng = (tempBBox.current.west + tempBBox.current.east) / 2;
      const centerLat = (tempBBox.current.south + tempBBox.current.north) / 2;

      markerRef.current.setLngLat([centerLng, centerLat]);
   }

   function updateHandles(skipHandle?: string) {
      for (const handle of getHandles()) {
         if (handle.id === skipHandle) continue;

         handleRefs.current[handle.id]?.marker.setLngLat([
            handle.lng,
            handle.lat,
         ]);
      }
   }

   function getHandles() {
      const box = tempBBox.current;

      const centerLng = (box.west + box.east) / 2;
      const centerLat = (box.south + box.north) / 2;

      return [
         {
            id: "nw",
            lng: box.west,
            lat: box.north,
            cursor: "nwse-resize",
         },
         {
            id: "n",
            lng: centerLng,
            lat: box.north,
            cursor: "ns-resize",
         },
         {
            id: "ne",
            lng: box.east,
            lat: box.north,
            cursor: "nesw-resize",
         },
         {
            id: "e",
            lng: box.east,
            lat: centerLat,
            cursor: "ew-resize",
         },
         {
            id: "se",
            lng: box.east,
            lat: box.south,
            cursor: "nwse-resize",
         },
         {
            id: "s",
            lng: centerLng,
            lat: box.south,
            cursor: "ns-resize",
         },
         {
            id: "sw",
            lng: box.west,
            lat: box.south,
            cursor: "nesw-resize",
         },
         {
            id: "w",
            lng: box.west,
            lat: centerLat,
            cursor: "ew-resize",
         },
      ];
   }

   //    const handles = [
   //       {
   //          id: "nw",
   //          lng: currentBBox.west,
   //          lat: currentBBox.north,
   //          cursor: "nwse-resize",
   //       },
   //       {
   //          id: "n",
   //          lng: centerLng,
   //          lat: currentBBox.north,
   //          cursor: "ns-resize",
   //       },
   //       {
   //          id: "ne",
   //          lng: currentBBox.east,
   //          lat: currentBBox.north,
   //          cursor: "nesw-resize",
   //       },
   //       {
   //          id: "e",
   //          lng: currentBBox.east,
   //          lat: centerLat,
   //          cursor: "ew-resize",
   //       },
   //       {
   //          id: "se",
   //          lng: currentBBox.east,
   //          lat: currentBBox.south,
   //          cursor: "nwse-resize",
   //       },
   //       {
   //          id: "s",
   //          lng: centerLng,
   //          lat: currentBBox.south,
   //          cursor: "ns-resize",
   //       },
   //       {
   //          id: "sw",
   //          lng: currentBBox.west,
   //          lat: currentBBox.south,
   //          cursor: "nesw-resize",
   //       },
   //       {
   //          id: "w",
   //          lng: currentBBox.west,
   //          lat: centerLat,
   //          cursor: "ew-resize",
   //       },
   //    ];

   function initializeSelectionLayers(map: maplibregl.Map) {
      if (!map.getSource("selection-box")) {
         map.addSource("selection-box", {
            type: "geojson",
            data: bboxToPolygon(tempBBox.current),
         });

         map.addLayer({
            id: "selection-fill",
            type: "fill",
            source: "selection-box",
            paint: {
               "fill-color": "#3b82f6",
               "fill-opacity": 0.2,
            },
         });

         map.addLayer({
            id: "selection-outline",
            type: "line",
            source: "selection-box",
            paint: {
               "line-color": "#2563eb",
               "line-width": 3,
            },
         });
      }
   }

   //* MAIN USE EFFECT *//
   useEffect(() => {
      if (!mapRef.current) return;

      const map = mapRef.current.getMap();

      if (map.isStyleLoaded()) {
         initializeSelectionLayers(map);
      } else {
         map.once("load", () => {
            initializeSelectionLayers(map);
         });
      }

      // 1. Create the center marker
      markerRef.current = new maplibregl.Marker({
         color: "#3b82f6",
         draggable: true,
      })
         .setLngLat([
            (bbox.west + bbox.east) / 2,
            (bbox.south + bbox.north) / 2,
         ])
         .addTo(map);

      // 2. Create the eight resize handles
      for (const handle of getHandles()) {
         const element = document.createElement("div");

         element.style.width = "12px";
         element.style.height = "12px";
         element.style.borderRadius = "50%";
         element.style.background = "#ffffff";
         element.style.border = "2px solid #2563eb";
         element.style.cursor = handle.cursor;
         element.style.boxSizing = "border-box";

         const marker = new maplibregl.Marker({
            element,
            draggable: true,
         })
            .setLngLat([handle.lng, handle.lat])
            .addTo(map);

         handleRefs.current[handle.id] = {
            marker,
         };

         marker.on("dragstart", () => {
            dragging.current = true;

            dragStartBBox.current = {
               ...tempBBox.current,
            };
         });

         marker.on("drag", (e) => {
            const { lng, lat } = e.target.getLngLat();

            const next = {
               ...dragStartBBox.current,
            };

            switch (handle.id) {
               case "n":
                  next.north = lat;
                  break;

               case "s":
                  next.south = lat;
                  break;

               case "e":
                  next.east = lng;
                  break;

               case "w":
                  next.west = lng;
                  break;

               case "ne":
                  next.north = lat;
                  next.east = lng;
                  break;

               case "nw":
                  next.north = lat;
                  next.west = lng;
                  break;

               case "se":
                  next.south = lat;
                  next.east = lng;
                  break;

               case "sw":
                  next.south = lat;
                  next.west = lng;
                  break;
            }

            const MIN_SIZE = 0.005;

            if (next.east - next.west < MIN_SIZE) return;

            if (next.north - next.south < MIN_SIZE) return;

            tempBBox.current = next;

            updatePolygon();

            updateMarker();

            updateHandles(handle.id);
         });

         marker.on("dragend", () => {
            dragging.current = false;

            setBBox(tempBBox.current);
         });
      }

      // 3. Attach drag events to the center marker
      markerRef.current.on("dragstart", (e) => {
         dragging.current = true;

         dragStart.current = e.target.getLngLat();

         dragStartBBox.current = {
            ...tempBBox.current,
         };
      });

      markerRef.current.on("drag", (e) => {
         const lngLat = e.target.getLngLat();

         const dx = lngLat.lng - dragStart.current.lng;
         const dy = lngLat.lat - dragStart.current.lat;

         tempBBox.current = {
            west: dragStartBBox.current.west + dx,
            east: dragStartBBox.current.east + dx,
            south: dragStartBBox.current.south + dy,
            north: dragStartBBox.current.north + dy,
         };

         updatePolygon();
         updateHandles();
         updateMarker();
      });

      markerRef.current.on("dragend", () => {
         dragging.current = false;

         setBBox(tempBBox.current);
      });

      return () => {
         markerRef.current?.remove();
         markerRef.current = null;

         if (map.getLayer("selection-fill")) {
            map.removeLayer("selection-fill");
         }

         if (map.getLayer("selection-outline")) {
            map.removeLayer("selection-outline");
         }

         if (map.getSource("selection-box")) {
            map.removeSource("selection-box");
         }

         Object.values(handleRefs.current).forEach(({ marker }) => {
            marker.remove();
         });

         handleRefs.current = {};

         if (map.getLayer("selection-handles-layer")) {
            map.removeLayer("selection-handles-layer");
         }

         if (map.getSource("selection-handles")) {
            map.removeSource("selection-handles");
         }
      };
   }, []);

   useEffect(() => {
      if (!markerRef.current) return;

      markerRef.current.setLngLat([
         (bbox.west + bbox.east) / 2,
         (bbox.south + bbox.north) / 2,
      ]);
   }, [bbox]);

   useEffect(() => {
      tempBBox.current = bbox;

      updatePolygon();
      updateHandles();
      updateMarker();
   }, [bbox]);

   return (
      <>
         {/* <Source
            id="selection-handles"
            type="geojson"
            data={bboxToHandlePoints(bbox)}>
            <Layer
               id="selection-handles-layer"
               type="circle"
               paint={{
                  "circle-radius": 6,
                  "circle-color": "#ffffff",
                  "circle-stroke-color": "#2563eb",
                  "circle-stroke-width": 2,
               }}
            />
         </Source> */}

         {/* {handles.map((handle) => (
            <ResizeHandle
               ref={(ref) => {
                  if (ref) {
                     handleRefs.current[handle.id] = ref;
                  }
               }}
               key={handle.id}
               lng={handle.lng}
               lat={handle.lat}
               cursor={handle.cursor}
               onDrag={(lng, lat) => resizeBox(handle.id, lng, lat)}
            />
         ))} */}
      </>
   );
}
