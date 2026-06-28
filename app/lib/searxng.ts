const BASE_URL = process.env.SEARXNG_URL!;

export async function searchWebsites(query: string) {
   const url =
      `${BASE_URL}/search` + `?q=${encodeURIComponent(query)}` + `&format=json`;

   console.log("Searching:", url);

   const response = await fetch(url);

   console.log("Status:", response.status);

   const text = await response.text();

   console.log(text);

   if (!response.ok) {
      throw new Error("SearXNG search failed.");
   }

   return JSON.parse(text);
}
