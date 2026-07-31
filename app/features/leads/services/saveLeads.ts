import Lead from "../models/Lead";

export async function saveLeads(leads: any[]) {
   if (!leads.length) {
      return {
         inserted: 0,
         modified: 0,
         matched: 0,
      };
   }

   const operations = leads.map((lead) => {
      const longitude = lead.longitude ?? lead.longtitude;

      return {
         updateOne: {
            filter: { cid: lead.cid },

            update: {
               $set: {
                  ...lead,

                  location:
                     longitude != null && lead.latitude != null
                        ? {
                             type: "Point",
                             coordinates: [longitude, lead.latitude],
                          }
                        : undefined,

                  raw: lead,
               },
            },

            upsert: true,
         },
      };
   });

   const result = await Lead.bulkWrite(operations);

   console.log({
      inserted: result.upsertedCount,
      modified: result.modifiedCount,
      matched: result.matchedCount,
   });

   return {
      inserted: result.upsertedCount,
      modified: result.modifiedCount,
      matched: result.matchedCount,
   };
}
