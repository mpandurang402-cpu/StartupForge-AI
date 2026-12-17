import { NextResponse } from "next/server";
import { getAuth } from "firebase-admin/auth";
import { getAdminApp, getAdminFirestore } from "@/src/lib/firebase/admin";
import { generateCoFounderResponse } from "@/src/lib/workflow/chat";

export const runtime = "nodejs";
export const maxDuration = 60;

function encodeLine(value: unknown) {
  return `${JSON.stringify(value)}\n`;
}

async function loadTrustedProjectContext(projectId: string, userId: string) {
  const db = getAdminFirestore();
  const projectSnapshot = await db.doc(`projects/${projectId}`).get();
  if (!projectSnapshot.exists || projectSnapshot.data()?.userId !== userId) {
    throw new Error("Project not found or access denied.");
  }

  const projectData = projectSnapshot.data() ?? {};
  const reportSnapshot = await db.collection("projectReports")
    .where("projectId", "==", projectId)
    .limit(10)
    .get();
  const reportData = reportSnapshot.docs.find((document) => document.data().userId === userId)?.data() ?? {};

  const chatSnapshot = await db.collection("projectChats")
    .where("projectId", "==", projectId)
    .limit(100)
    .get();
  const history = chatSnapshot.docs
    .map((document) => document.data())
    .filter((item) => item.userId === userId && ["user", "assistant"].includes(String(item.role)))
    .sort((left, right) => {
      const leftTime = left.createdAt?.toMillis?.() ?? 0;
      const rightTime = right.createdAt?.toMillis?.() ?? 0;
      return leftTime - rightTime;
    })
    .slice(-24)
    .map((item) => ({ role: item.role, content: String(item.content ?? "") }));

  return {
    project: {
      projectId,
      title: String(projectData.title ?? "Untitled venture"),
      idea: String(projectData.idea ?? ""),
      industry: String(projectData.industry ?? ""),
      targetAudience: String(projectData.targetAudience ?? ""),
      businessModel: String(projectData.businessModel ?? ""),
      country: String(projectData.country ?? "India"),
      city: String(projectData.city ?? ""),
      budget: String(projectData.budget ?? ""),
      startupScore: Number(projectData.startupScore ?? 0),
      status: String(projectData.status ?? "draft"),
    },
    report: {
      research: reportData.research ?? null,
      liveMarketResearch: reportData.liveMarketResearch ?? null,
      prd: reportData.prd ?? null,
      validation: reportData.validation ?? null,
      architecture: reportData.architecture ?? null,
      codePlan: reportData.codePlan ?? null,
      businessPlan: reportData.businessPlan ?? null,
      founderSynthesis: reportData.founderSynthesis ?? null,
      reportReview: reportData.reportReview ?? null,
    },
    history,
  };
}

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return NextResponse.json({ error: "Sign in to use Founder Copilot." }, { status: 401 });

    const decoded = await getAuth(getAdminApp()).verifyIdToken(token);
    const body = await request.json();
    const projectId = String(body.projectId ?? "").trim();
    const userQuestion = String(body.userQuestion ?? "").trim();
    const stream = body.stream !== false;

    if (!projectId || !userQuestion) {
      return NextResponse.json({ error: "projectId and userQuestion are required." }, { status: 400 });
    }
    if (userQuestion.length > 4000) {
      return NextResponse.json({ error: "Keep your question under 4,000 characters." }, { status: 400 });
    }

    // Never trust project data sent by the browser. Load the user's project and
    // report from the Admin SDK after verifying ownership of the project.
    const projectContext = await loadTrustedProjectContext(projectId, decoded.uid);
    const result = await generateCoFounderResponse({ userQuestion, projectContext });

    if (!stream) {
      return NextResponse.json({
        success: true,
        projectId,
        route: result.route,
        answer: result.answer,
      });
    }

    const responseStream = new ReadableStream({
      start(controller) {
        const writer = (value: unknown) => controller.enqueue(new TextEncoder().encode(encodeLine(value)));
        try {
          // The model currently returns a complete answer; chunk it for the
          // existing client experience without adding artificial timer delays.
          const chunkSize = 48;
          for (let index = 0; index < result.answer.length; index += chunkSize) {
            writer({ type: "chunk", content: result.answer.slice(index, index + chunkSize) });
          }
          writer({ type: "done", route: result.route, fullAnswer: result.answer });
        } catch (error) {
          writer({ type: "error", error: error instanceof Error ? error.message : "Chat response failed." });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat generation failed.";
    const status = message.includes("access denied") || message.includes("not found") ? 404 : 500;
    console.error("[Founder Copilot] Request failed:", message);
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
