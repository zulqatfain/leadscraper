import { spawn } from "child_process";
import path from "path";

interface BoundingBox {
   south: number;
   west: number;
   north: number;
   east: number;
}

interface RunScraperOptions {
   jobDir: string;
   bbox?: BoundingBox;
   cellSize?: number;
   depth?: number;
}

export async function runScraper({
   jobDir,
   bbox,
   cellSize = 0.1,
   depth = 10,
}: RunScraperOptions): Promise<void> {
   return new Promise((resolve, reject) => {
      const args = [
         "run",
         "--rm",

         // Persist the downloaded driver
         "-v",
         "gosom-driver-cache:/opt",

         "-v",
         `${path.resolve(jobDir)}:/data`,

         "gosom/google-maps-scraper",

         "-input",
         "/data/queries.txt",

         "-json",

         "-results",
         "/data/results.json",
      ];

      // Enable grid search only if a bounding box was provided.
      if (bbox) {
         args.push(
            "-grid-bbox", // gosom uses a single hyphen '-bbox' instead of '--grid-bbox'
            `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`, // Format must be "south,west,north,east" without spaces or brackets
            "-grid-cell", // gosom uses a single hyphen '-grid-cell'
            String(cellSize),
         );
      }

      // Add concurrency settings
      args.push(
         "-c",
         "6",

         "-browser-pool-size",
         "3",

         "-pages-per-browser",
         "2",
      );

      // Common options
      args.push(
         "-depth",
         String(depth),

         "-exit-on-inactivity",
         "3m",
      );

      // Approximate total grid cells
      let totalCells = 0;

      if (bbox) {
         const latKm = (bbox.north - bbox.south) * 111;
         const lngKm =
            (bbox.east - bbox.west) *
            111 *
            Math.cos((((bbox.north + bbox.south) / 2) * Math.PI) / 180);

         const rows = Math.ceil(latKm / cellSize);
         const cols = Math.ceil(lngKm / cellSize);

         totalCells = rows * cols;
      }

      let progressDrawn = false;
      let completed = 0;
      let speed = 0;

      console.log("========== Docker Command ==========");
      console.log("docker " + args.join(" "));
      console.log("====================================");

      console.log("Job Directory:");
      console.log(path.resolve(jobDir));

      const docker = spawn("docker", args);

      docker.stderr.on("data", (data) => {
         const text = data.toString();

         for (const line of text.split("\n")) {
            if (!line.trim()) continue;

            try {
               const log = JSON.parse(line);

               // Update speed whenever Scrapemate publishes stats
               if (
                  log.component === "scrapemate" &&
                  typeof log.numOfJobsCompleted === "number"
               ) {
                  speed = parseFloat(log.speed);
               }

               // Count every completed job
               if (
                  log.component === "scrapemate" &&
                  log.message === "job finished"
               ) {
                  completed++;

                  const percent = (completed / totalCells) * 100;

                  let eta = "--";

                  if (speed > 0) {
                     const remaining = totalCells - completed;
                     const etaMinutes = remaining / speed;

                     const hours = Math.floor(etaMinutes / 60);
                     const minutes = Math.round(etaMinutes % 60);

                     eta = `${hours}h ${minutes}m`;
                  }

                  if (progressDrawn) {
                     process.stdout.write("\x1b[6A");
                  }

                  process.stdout.write("\x1b[J");

                  console.log("──────────────────────────────────────────────");
                  console.log(
                     `Progress: ${completed.toLocaleString()} / ${totalCells.toLocaleString()} (${percent.toFixed(1)}%)`,
                  );
                  console.log(`Speed:    ${speed.toFixed(1)} jobs/min`);
                  console.log(`ETA:      ${eta}`);
                  console.log("──────────────────────────────────────────────");
                  console.log();

                  progressDrawn = true;

                  continue;
               }
            } catch {
               // Not JSON
            }

            try {
               const log = JSON.parse(line);
               // Ignore all Scrapemate logs except progress
               if (log.component === "scrapemate") {
                  continue;
               }
            } catch {
               // Print only non-JSON output
               process.stdout.write(line + "\n");
            }
         }
      });

      //!
      // docker.stdout.on("data", (data) => {
      //    process.stdout.write(data);
      // });

      // docker.stderr.on("data", (data) => {
      //    process.stderr.write(data);
      // });

      // docker.stdout.on("data", (data) => {
      //    console.log("STDOUT:");
      //    console.log(data.toString());
      // });

      // docker.stderr.on("data", (data) => {
      //    console.log("STDERR:");
      //    console.log(data.toString());
      // });

      docker.on("error", (err) => {
         reject(err);
      });

      docker.on("close", (code) => {
         console.log(`Docker exited with code ${code}`);

         if (code === 0) {
            resolve();
         } else {
            reject(new Error(`Docker exited with code ${code}`));
         }
      });
   });
}
