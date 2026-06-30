import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import dbConnect from "@/app/lib/db";
import { saveLeads } from "@/app/features/leads/services/saveLeads";
import { runScraper } from "@/app/lib/gosom";

export async function POST(req: NextRequest) {
   try {
      const { query, bbox, cellSize, depth } = await req.json();

      if (!query?.trim()) {
         return NextResponse.json(
            { error: "Query is required." },
            { status: 400 },
         );
      }

      // Connect to MongoDB
      await dbConnect();

      const jobId = randomUUID();

      const jobDir = path.join(process.cwd(), "storage", "jobs", jobId);

      await fs.mkdir(jobDir, { recursive: true });

      const queriesPath = path.join(jobDir, "queries.txt");
      const resultsPath = path.join(jobDir, "results.json");

      await fs.writeFile(queriesPath, `${query}\n`);

      await runScraper({
         jobDir,
         bbox,
         cellSize,
         depth,
      });

      console.log("Scraper finished");

      const text = await fs.readFile(resultsPath, "utf8");
      console.log("Read results");

      const results = text
         .trim()
         .split(/\r?\n/)
         .filter(Boolean)
         .map((line) => JSON.parse(line));
      console.log("Parsed", results.length);

      // Save scraped leads
      console.log("Saving...");
      const database = await saveLeads(results);

      console.log("Saved!");

      // Delete the temporary job folder
      await fs.rm(jobDir, {
         recursive: true,
         force: true,
      });

      return NextResponse.json({
         success: true,
         leads: results,
         database,
      });
   } catch (error) {
      console.error(error);

      return NextResponse.json(
         {
            error: error instanceof Error ? error.message : String(error),
         },
         { status: 500 },
      );
   }
}
