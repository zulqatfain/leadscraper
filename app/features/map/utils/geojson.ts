import { BoundingBox } from "../types/bbox";

export function bboxToPolygon(bbox: BoundingBox) {
   return {
      type: "Feature",
      geometry: {
         type: "Polygon",
         coordinates: [
            [
               [bbox.west, bbox.south],
               [bbox.east, bbox.south],
               [bbox.east, bbox.north],
               [bbox.west, bbox.north],
               [bbox.west, bbox.south],
            ],
         ],
      },
   };
}

export function bboxToHandlePoints(bbox: BoundingBox) {
   const centerLng = (bbox.west + bbox.east) / 2;
   const centerLat = (bbox.south + bbox.north) / 2;

   return {
      type: "FeatureCollection",
      features: [
         point("nw", bbox.west, bbox.north),
         point("n", centerLng, bbox.north),
         point("ne", bbox.east, bbox.north),

         point("e", bbox.east, centerLat),

         point("se", bbox.east, bbox.south),
         point("s", centerLng, bbox.south),
         point("sw", bbox.west, bbox.south),

         point("w", bbox.west, centerLat),
      ],
   };
}

function point(id: string, lng: number, lat: number) {
   return {
      type: "Feature",
      properties: {
         id,
      },
      geometry: {
         type: "Point",
         coordinates: [lng, lat],
      },
   };
}
