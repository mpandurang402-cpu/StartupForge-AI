import { NextResponse } from "next/server";
import { getAuth } from "firebase-admin/auth";
import { getAdminApp, getAdminFirestore } from "@/src/lib/firebase/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

type TavilyResult = {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
  published_date?: string;
};

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return NextResponse.json({ error: "Sign in to run live research." }, { status: 401 });

    const decoded = await getAuth(getAdminApp()).verifyIdToken(token);
    const body = await request.json();
    const projectId = String(body.projectId ?? "").trim();
    const queryText = String(body.query ?? "").trim();
    if (!projectId || !queryText) return NextResponse.json({ error: "Project and research query are required." }, { status: 400 });
    if (queryText.length > 600) return NextResponse.json({ error: "Keep the research query under 600 characters." }, { status: 400 });

    const db = getAdminFirestore();
    const projectRef = db.doc(`projects/${projectId}`);
    const projectSnapshot = await projectRef.get();
    if (!projectSnapshot.exists || projectSnapshot.data()?.userId !== decoded.uid) {
      return NextResponse.json({ error: "Project not found or access denied." }, { status: 404 });
    }

    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Live research is not configured yet. Add TAVILY_API_KEY to the server environment to enable web-backed research." }, { status: 503 });
    }

    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        query: queryText,
        search_depth: "basic",
        topic: "general",
        max_results: 8,
        include_published_date: true,
        include_answer: true,
        include_raw_content: false,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const providerMessage = payload?.detail?.error || payload?.error || `Search provider returned ${response.status}`;
      return NextResponse.json({ error: providerMessage }, { status: response.status === 429 ? 429 : 502 });
    }

    const sources = (Array.isArray(payload.results) ? payload.results : [])
      .filter((item: TavilyResult) => item.url && item.title)
      .map((item: TavilyResult) => ({
        title: String(item.title),
        url: String(item.url),
        content: String(item.content ?? ""),
        relevance: typeof item.score === "number" ? item.score : null,
        publishedDate: item.published_date ?? null,
      }));

    const researchRecord = {
      query: queryText,
      answer: String(payload.answer ?? ""),
      sources,
      researchedAt: new Date().toISOString(),
      provider: "Tavily",
    };

    const reportQuery = await db.collection("projectReports").where("projectId", "==", projectId).limit(10).get();
    const ownedReport = reportQuery.docs.find((doc) => doc.data().userId === decoded.uid);
    if (ownedReport) {
      await ownedReport.ref.set({ liveMarketResearch: researchRecord, updatedAt: new Date() }, { merge: true });
    }

    return NextResponse.json({ success: true, research: researchRecord });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Live market research failed.";
    console.error("[Live Research] Failed:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
