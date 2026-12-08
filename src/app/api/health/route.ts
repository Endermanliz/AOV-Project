import { NextResponse } from "next/server";
import { getDataSourceMode, getLatestPatch } from "@/lib/data";

export async function GET() {
  const [mode, latestPatch] = await Promise.all([
    getDataSourceMode(),
    getLatestPatch(),
  ]);

  return NextResponse.json({
    ok: true,
    mode,
    latestPatch: latestPatch.version,
    timestamp: new Date().toISOString(),
  });
}
