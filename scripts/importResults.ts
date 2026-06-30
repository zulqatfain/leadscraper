import dotenv from "dotenv";

dotenv.config({
   path: ".env.local",
});

import dbConnect from "@/app/lib/db";

import fs from "fs/promises";
import path from "path";

import Lead from "@/app/features/leads/models/Lead";

const JOBS_DIR = path.join(process.cwd(), "storage", "jobs");

async function getAllResultFiles(dir: string): Promise<string[]> {
   const entries = await fs.readdir(dir, { withFileTypes: true });

   let files: string[] = [];

   for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
         files.push(...(await getAllResultFiles(fullPath)));
      } else if (entry.name === "results.json") {
         files.push(fullPath);
      }
   }

   return files;
}

async function main() {
   await dbConnect();

   const files = await getAllResultFiles(JOBS_DIR);

   console.log(`Found ${files.length} results.json files\n`);

   let totalRead = 0;
   let totalInserted = 0;
   let totalExisting = 0;

   for (const file of files) {
      const raw = await fs.readFile(file, "utf8");

      if (!raw.trim()) continue;

      const places = raw
         .trim()
         .split(/\r?\n/)
         .filter(Boolean)
         .map((line) => JSON.parse(line));

      totalRead += places.length;

      const docs = places.filter((p: any) => p.cid);

      if (!docs.length) continue;

      const operations = docs.map((doc: any) => {
         const lead = {
            // IDs
            cid: doc.cid,
            inputId: doc.input_id,

            // Basic info
            title: doc.title,
            category: doc.category,
            categories: doc.categories,

            address: doc.address,
            phone: doc.phone,
            website: doc.web_site,
            link: doc.link,

            plusCode: doc.plus_code,

            description: doc.description,

            // Ratings
            rating: doc.review_rating,
            reviewCount: doc.review_count,

            // GeoJSON
            location:
               doc.latitude != null && doc.longtitude != null
                  ? {
                       type: "Point",
                       coordinates: [doc.longtitude, doc.latitude],
                    }
                  : undefined,

            // Status
            status: doc.status,
            timezone: doc.timezone,
            priceRange: doc.price_range,

            // Hours
            openHours: doc.open_hours,
            popularTimes: doc.popular_times,

            // Images
            thumbnail: doc.thumbnail,
            images: doc.images,

            // Ratings breakdown
            reviewsPerRating: doc.reviews_per_rating,

            // Extra
            menu: doc.menu,
            owner: doc.owner,
            completeAddress: doc.complete_address,
            about: doc.about,
            orderOnline: doc.order_online,
            reservations: doc.reservations,

            // Preserve the complete original scraper output
            raw: doc,
         };

         return {
            updateOne: {
               filter: { cid: lead.cid },
               update: {
                  $setOnInsert: lead,
               },
               upsert: true,
            },
         };
      });

      const result = await Lead.bulkWrite(operations, {
         ordered: false,
      });

      totalInserted += result.upsertedCount;
      totalExisting += result.matchedCount;

      console.log(
         `${path.basename(path.dirname(file))} -> Read: ${
            docs.length
         }, Inserted: ${result.upsertedCount}, Existing: ${result.matchedCount}`,
      );

      const jobDir = path.dirname(file);

      await fs.rm(jobDir, {
         recursive: true,
         force: true,
      });

      console.log(`Deleted ${path.basename(jobDir)}`);
   }

   console.log("\n========== SUMMARY ==========");
   console.log(`Files processed : ${files.length}`);
   console.log(`Places read     : ${totalRead}`);
   console.log(`Inserted        : ${totalInserted}`);
   console.log(`Already existed : ${totalExisting}`);
}

main()
   .then(() => process.exit(0))
   .catch((err) => {
      console.error(err);
      process.exit(1);
   });
