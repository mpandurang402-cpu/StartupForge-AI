import { NextResponse } from "next/server";
import { getAdminFirestore } from "@/src/lib/firebase/admin";

export const runtime = "nodejs";
// Always evaluated at request time (never prerendered at build). The Cache-Control header below lets the CDN
// serve a cached value for 5 minutes, so the landing page does not cost a Firestore read per visitor.
export const dynamic = "force-dynamic";

/**
 * GET /api/stats
 * Returns only the number of completed blueprints. No user, project or content data is exposed.
 * If the Admin SDK is not configured, responds with { blueprints: null } and the UI hides the tile.
 */
export async function GET() {
  try {
    const snapshot = await getAdminFirestore().collection("projects").where("status", "==", "completed").count().get();
    return NextResponse.json(
      { blueprints: snapshot.data().count },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch (error) {
    console.error("[api/stats] Could not count blueprints:", error instanceof Error ? error.message : error);
    return NextResponse.json({ blueprints: null }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
