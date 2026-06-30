import { spawn } from "child_process";
import path from "path";

interface RunScraperOptions {
   jobDir: string;
}

export async function runScraper({ jobDir }: RunScraperOptions): Promise<void> {
   return new Promise((resolve, reject) => {
      //   const docker = spawn("docker", [
      //      "run",
      //      "--rm",

      //      "-v",
      //      `${path.resolve(jobDir)}:/data`,

      //      "gosom/google-maps-scraper",

      //      "-input",
      //      "/data/queries.txt",

      //      "-json",

      //      "-results",
      //      "/data/results.json",

      //      "-depth",
      //      "1",

      //      "-exit-on-inactivity",
      //      "3m",
      //   ]);

      const args = [
         "run",
         "--rm",

         "-v",
         `${path.resolve(jobDir)}:/data`,

         "gosom/google-maps-scraper",

         "-input",
         "/data/queries.txt",

         "-json",

         "-results",
         "/data/results.json",

         "-depth",
         "1",

         "-exit-on-inactivity",
         "3m",
      ];

      console.log("========== Docker Command ==========");
      console.log("docker " + args.join(" "));
      console.log("====================================");

      console.log("Current Working Directory:");
      console.log(process.cwd());

      console.log("Resolved Job Directory:");
      console.log(path.resolve(jobDir));

      console.log("PATH:");
      console.log(process.env.PATH);

      console.log("DOCKER_HOST:");
      console.log(process.env.DOCKER_HOST);

      console.log("HTTP_PROXY:");
      console.log(process.env.HTTP_PROXY);

      console.log("HTTPS_PROXY:");
      console.log(process.env.HTTPS_PROXY);

      const docker = spawn("docker", args);

      let stdout = "";

      docker.stdout.on("data", (data) => {
         stdout += data.toString();
         console.log(data.toString());
      });

      let stderr = "";

      docker.stderr.on("data", (data) => {
         stderr += data.toString();
         console.error(data.toString());
      });

      docker.on("error", reject);

      docker.on("close", (code) => {
         console.log("Docker exited:", code);

         console.log("========== STDOUT ==========");
         console.log(stdout);

         console.log("========== STDERR ==========");
         console.log(stderr);

         if (code === 0) {
            resolve();
         } else {
            reject(new Error(stderr));
         }
      });
   });
}
