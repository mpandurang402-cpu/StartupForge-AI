import { NextResponse } from "next/server";
import { getAuth } from "firebase-admin/auth";
import { getAdminApp, getAdminFirestore } from "@/src/lib/firebase/admin";
import { executeWorkflowWithProgress } from "@/src/lib/workflow/executor";
import type { WorkflowStep } from "@/src/lib/types/workflow";
import { classifyBusiness, getWorkflowStepsForBusiness } from "@/src/lib/workflow/selection";
import {
  hasEnoughCreditsAdmin,
  deductCreditsAdmin,
  calculateWorkflowCost,
  getUserCreditsAdmin,
} from "@/services/credit-admin.service";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutes

function encodeLine(value: unknown) {
  return `${JSON.stringify(value)}\n`;
}

export async function POST(request: Request) {
  const startTime = Date.now();
  let projectId = "";
  let userId = "";

  try {
    const body = await request.json();
    projectId = String(body.projectId ?? "").trim();
    const steps = Array.isArray(body.steps) ? (body.steps as WorkflowStep[]) : undefined;

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    // Never trust a userId supplied in JSON. Verify the Firebase ID token and
    // derive identity from its signed UID before reading credits or project data.
    const authorization = request.headers.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) {
      return NextResponse.json({ error: "Authentication is required. Please sign in again." }, { status: 401 });
    }

    const decodedToken = await getAuth(getAdminApp()).verifyIdToken(token);
    userId = decodedToken.uid;

    const suppliedUserId = String(body.userId ?? body.uid ?? "").trim();
    if (suppliedUserId && suppliedUserId !== userId) {
      return NextResponse.json({ error: "The authenticated account does not match the requested user." }, { status: 403 });
    }

    // Load authoritative business details from Firestore and confirm ownership.
    const db = getAdminFirestore();
    const projectSnapshot = await db.doc(`projects/${projectId}`).get();
    if (!projectSnapshot.exists) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    const projectData = projectSnapshot.data() ?? {};
    if (projectData.userId !== userId) {
      return NextResponse.json({ error: "You do not have access to this project." }, { status: 403 });
    }

    const idea = String(projectData.idea ?? "").trim();
    const industry = String(projectData.industry ?? "");
    const targetAudience = String(projectData.targetAudience ?? "");
    const businessModel = String(projectData.businessModel ?? "");
    const country = String(projectData.country ?? "India");
    const city = String(projectData.city ?? "");
    const budget = String(projectData.budget ?? "");

    console.log("=== WORKFLOW GENERATION STARTED ===");
    console.log(`ProjectId: ${projectId}`);
    console.log(`Authenticated user: ${userId}`);
    console.log(`Idea: ${idea.substring(0, 100)}...`);
    console.log(`Steps: ${steps?.join(", ") || "all"}`);

    if (!idea) {
      return NextResponse.json({ error: "The saved project does not contain a startup idea." }, { status: 400 });
    }

    // Select agents from the saved business model, not untrusted browser fields.
    const workflowInput = { idea, industry, targetAudience, businessModel, country, city, budget };
    const classification = classifyBusiness(workflowInput);
    const selectedSteps = getWorkflowStepsForBusiness(workflowInput, steps);
    if (selectedSteps.length === 0) {
      return NextResponse.json({ error: "No workflow steps were selected for this business." }, { status: 400 });
    }

    console.log("Business classification:", classification);
    console.log("Selected workflow steps:", selectedSteps.join(", "));

    // Credit cost follows the selected agents (2 credits per step).
    const creditCost = calculateWorkflowCost(selectedSteps);
    console.log(`Credit cost for this operation: ${creditCost} credits`);

    // Check if user has enough credits
    const currentCredits = await getUserCreditsAdmin(userId);
    console.log(`User current credits: ${currentCredits}`);

    if (!await hasEnoughCreditsAdmin(userId, creditCost)) {
      console.error(`ERROR: Insufficient credits. Required: ${creditCost}, Available: ${currentCredits}`);
      return NextResponse.json(
        {
          error: "Insufficient credits",
          required: creditCost,
          available: currentCredits,
          message: `You need ${creditCost} credits to generate this workflow. You currently have ${currentCredits} credits.`,
        },
        { status: 402 } // 402 Payment Required
      );
    }

    const stream = new ReadableStream({
      async start(controller) {
        const writer = (value: unknown) => {
          try {
            controller.enqueue(new TextEncoder().encode(encodeLine(value)));
          } catch (err) {
            console.error("ERROR: Failed to write to stream", err);
          }
        };

        try {
          console.log("Starting workflow execution...");
          
          const result = await executeWorkflowWithProgress({ projectId, userId, idea, industry, targetAudience, businessModel, country, city, budget, steps: selectedSteps }, async (event) => {
            console.log(`PROGRESS: ${event.type} - ${event.label || event.step || ""}`, {
              step: event.step,
              status: event.state?.metadata?.status,
            });
            writer({ type: "progress", event });
          });

          const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
          
          console.log("=== WORKFLOW GENERATION COMPLETED ===");
          console.log(`Execution time: ${executionTime}s`);
          console.log(`Status: ${result.metadata.status}`);
          console.log(`Research generated: ${!!result.research}`);
          console.log(`Product plan generated: ${!!result.productPlan}`);
          console.log(`Validation generated: ${!!result.validation}`);
          console.log(`Architecture generated: ${!!result.architecture}`);
          console.log(`Code plan generated: ${!!result.codePlan}`);
          console.log(`Token usage: ${result.metadata.tokenUsage.totalTokens}`);
          
          if (result.errors && result.errors.length > 0) {
            console.error("ERRORS DURING GENERATION:", result.errors);
          }

          // Deduct credits only after successful generation
          if (result.metadata.status === "completed") {
            try {
              const creditResult = await deductCreditsAdmin(
                userId,
                creditCost,
                steps && steps.length > 0
                  ? `Regenerated steps: ${steps.join(", ")}`
                  : "Full workflow generation",
                projectId,
                {
                  executionId: result.metadata.executionId,
                  steps: selectedSteps,
                businessClassification: classification,
                  tokenUsage: result.metadata.tokenUsage,
                }
              );
              console.log(`Credits deducted successfully. New balance: ${creditResult.newBalance}`);
              
              writer({
                type: "result",
                success: true,
                projectId,
                executionId: result.metadata.executionId,
                creditsDeducted: creditCost,
                newCreditBalance: creditResult.newBalance,
                data: {
                  research: result.research,
                  productPlan: result.productPlan,
                  validation: result.validation,
                  architecture: result.architecture,
                  codePlan: result.codePlan,
                  metadata: result.metadata,
                  businessPlan: result.businessPlan,
                  founderSynthesis: result.founderSynthesis,
                  reportReview: result.reportReview,
                  businessClassification: classification,
                },
              });
            } catch (creditError) {
              console.error("ERROR: Failed to deduct credits after generation:", creditError);
              // Still return success for generation, but log credit issue
              writer({
                type: "result",
                success: true,
                projectId,
                executionId: result.metadata.executionId,
                creditWarning: "Credits could not be deducted. Please contact support.",
                data: {
                  research: result.research,
                  productPlan: result.productPlan,
                  validation: result.validation,
                  architecture: result.architecture,
                  codePlan: result.codePlan,
                  metadata: result.metadata,
                  businessPlan: result.businessPlan,
                  founderSynthesis: result.founderSynthesis,
                  reportReview: result.reportReview,
                  businessClassification: classification,
                },
              });
            }
          } else {
            // Generation failed - don't deduct credits
            console.log("Generation failed or incomplete - credits not deducted");
            writer({
              type: "result",
              success: result.metadata.status === "completed",
              projectId,
              executionId: result.metadata.executionId,
              data: {
                research: result.research,
                productPlan: result.productPlan,
                validation: result.validation,
                architecture: result.architecture,
                codePlan: result.codePlan,
                metadata: result.metadata,
              },
            });
          }
        } catch (error) {
          const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
          const errorMessage = error instanceof Error ? error.message : "Workflow generation failed";
          
          console.error("=== WORKFLOW GENERATION FAILED ===");
          console.error(`Execution time: ${executionTime}s`);
          console.error(`Error: ${errorMessage}`);
          console.error("Stack trace:", error);

          writer({
            type: "result",
            success: false,
            error: errorMessage,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
    const message = error instanceof Error ? error.message : "Workflow generation failed";
    
    console.error("=== API ROUTE ERROR ===");
    console.error(`Execution time: ${executionTime}s`);
    console.error(`ProjectId: ${projectId || "unknown"}`);
    console.error(`UserId: ${userId || "unknown"}`);
    console.error(`Error: ${message}`);
    console.error("Stack trace:", error);

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
