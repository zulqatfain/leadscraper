import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import { runScraper } from "@/app/lib/gosom";

export async function POST(req: NextRequest) {
   try {
      const { query } = await req.json();

      if (!query?.trim()) {
         return NextResponse.json(
            { error: "Query is required." },
            { status: 400 },
         );
      }

      const jobId = randomUUID();

      const jobDir = path.join(process.cwd(), "storage", "jobs", jobId);

      await fs.mkdir(jobDir, { recursive: true });

      const queriesPath = path.join(jobDir, "queries.txt");
      const resultsPath = path.join(jobDir, "results.json");

      await fs.writeFile(queriesPath, `${query}\n`);

      await runScraper({
         jobDir,
      });

      const text = await fs.readFile(resultsPath, "utf8");

      const results = text
         .trim()
         .split(/\r?\n/)
         .filter(Boolean)
         .map((line) => JSON.parse(line));

      return NextResponse.json(results);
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
