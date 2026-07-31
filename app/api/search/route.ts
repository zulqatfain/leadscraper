import { NextResponse } from "next/server";
import { searchWebsites } from "@/app/lib/searxng";

export async function GET() {
   const results = await searchWebsites("dentists london");

   return NextResponse.json(results);
}
