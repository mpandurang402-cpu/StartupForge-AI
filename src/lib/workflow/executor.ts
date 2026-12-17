import { randomUUID } from "crypto";
import { loadWorkflowProject, persistWorkflowSnapshot, setWorkflowProjectStatus } from "@/src/lib/workflow/firestore";
import { type WorkflowState } from "@/src/lib/workflow/state";
import { runWorkflowStep, saveNode, synthesisAndReviewNode } from "@/src/lib/workflow/nodes";
import type { WorkflowStep } from "@/src/lib/types/workflow";
import { classifyBusiness, getWorkflowStepsForBusiness } from "@/src/lib/workflow/selection";

export interface ExecuteWorkflowInput {
  projectId: string;
  userId: string;
  idea: string;
  industry?: string;
  targetAudience?: string;
  businessModel?: string;
  country?: string;
  city?: string;
  budget?: string;
  steps?: WorkflowStep[];
}

export function createInitialWorkflowState(input: ExecuteWorkflowInput): WorkflowState {
  const now = new Date().toISOString();

  return {
    projectId: input.projectId,
    userId: input.userId,
    idea: input.idea,
    industry: input.industry || "",
    targetAudience: input.targetAudience || "",
    businessModel: input.businessModel || "",
    country: input.country || "India",
    city: input.city || "",
    budget: input.budget || "",
    businessPlan: null,
    founderSynthesis: null,
    reportReview: null,
    research: null,
    productPlan: null,
    validation: null,
    architecture: null,
    codePlan: null,
    liveMarketResearch: null,
    errors: [],
    metadata: {
      status: "idle",
      currentStep: null,
      executionId: randomUUID(),
      startedAt: now,
      updatedAt: now,
      retryCount: 0,
      tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    },
  };
}


async function loadInitialState(input: ExecuteWorkflowInput): Promise<WorkflowState> {
  const freshState = createInitialWorkflowState(input);
  const { report } = await loadWorkflowProject(input.projectId, input.userId);

  if (!report) return freshState;

  // Partial regeneration must retain the untouched specialist outputs so the
  // synthesis agent can reason across the complete business plan.
  return {
    ...freshState,
    research: report.research ?? null,
    productPlan: report.prd ?? report.productPlan ?? null,
    validation: report.validation ?? null,
    architecture: report.architecture ?? null,
    codePlan: report.codePlan ?? null,
    businessPlan: report.businessPlan ?? null,
    founderSynthesis: report.founderSynthesis ?? null,
    reportReview: report.reportReview ?? null,
    liveMarketResearch: report.liveMarketResearch ?? null,
  } as WorkflowState;
}

function mergeUpdate(currentState: WorkflowState, update: Partial<WorkflowState>): WorkflowState {
  return {
    ...currentState,
    ...update,
    metadata: { ...currentState.metadata, ...(update.metadata ?? {}) },
    // Nodes return the complete error list when they add an error; don't duplicate it.
    errors: (update.errors ?? currentState.errors) as WorkflowState["errors"],
  };
}

async function runStepsAndSynthesis(
  initialState: WorkflowState,
  selectedSteps: WorkflowStep[],
  onProgress?: (event: WorkflowProgressEvent) => Promise<void> | void
): Promise<WorkflowState> {
  let currentState = initialState;

  for (const step of selectedSteps) {
    const update = await runWorkflowStep(step, currentState);
    currentState = mergeUpdate(currentState, update as Partial<WorkflowState>);
    await persistWorkflowSnapshot(currentState);

    if (currentState.metadata.status === "failed") {
      await onProgress?.({
        type: "step_failed",
        step,
        label: `${step} needs attention`,
        state: currentState,
        error: currentState.errors[currentState.errors.length - 1]?.message,
        plannedSteps: selectedSteps,
      });
      return currentState;
    }

    await onProgress?.({
      type: "step_completed",
      step,
      label: `${step} completed`,
      state: currentState,
      plannedSteps: selectedSteps,
    });
  }

  await onProgress?.({
    type: "synthesis_started",
    label: "Connecting specialist findings and reviewing the founder playbook",
    state: currentState,
    plannedSteps: selectedSteps,
  });

  const synthesisUpdate = await synthesisAndReviewNode(currentState);
  currentState = mergeUpdate(currentState, synthesisUpdate as Partial<WorkflowState>);
  await persistWorkflowSnapshot(currentState);

  if (currentState.metadata.status === "failed") {
    await onProgress?.({
      type: "step_failed",
      label: "Founder synthesis needs attention",
      state: currentState,
      error: currentState.errors[currentState.errors.length - 1]?.message,
      plannedSteps: selectedSteps,
    });
    return currentState;
  }

  await onProgress?.({
    type: "synthesis_completed",
    label: "Founder playbook reviewed and ready",
    state: currentState,
    plannedSteps: selectedSteps,
  });

  const finalUpdate = await saveNode(currentState);
  currentState = mergeUpdate(currentState, finalUpdate as Partial<WorkflowState>);
  await persistWorkflowSnapshot(currentState);

  await onProgress?.({
    type: "completed",
    label: "Your founder blueprint is ready",
    state: currentState,
    plannedSteps: selectedSteps,
  });

  return currentState;
}

export async function executeWorkflow(input: ExecuteWorkflowInput) {
  const state = await loadInitialState(input);
  const selectedSteps = getWorkflowStepsForBusiness(input, input.steps);
  const classification = classifyBusiness(input);

  await setWorkflowProjectStatus(input.projectId, "generating", {
    workflowStatus: "idle",
    workflowExecutionId: state.metadata.executionId,
    workflowStartedAt: state.metadata.startedAt,
    businessClassification: classification,
    plannedWorkflowSteps: selectedSteps,
  });

  return runStepsAndSynthesis(state, selectedSteps);
}

export interface WorkflowProgressEvent {
  type: "started" | "step_completed" | "step_failed" | "synthesis_started" | "synthesis_completed" | "completed";
  step?: WorkflowStep;
  label?: string;
  state?: WorkflowState;
  error?: string;
  plannedSteps?: WorkflowStep[];
}

export async function executeWorkflowWithProgress(
  input: ExecuteWorkflowInput,
  onProgress: (event: WorkflowProgressEvent) => Promise<void> | void
) {
  const state = await loadInitialState(input);
  const selectedSteps = getWorkflowStepsForBusiness(input, input.steps);
  const classification = classifyBusiness(input);

  await setWorkflowProjectStatus(input.projectId, "generating", {
    workflowStatus: "idle",
    workflowExecutionId: state.metadata.executionId,
    workflowStartedAt: state.metadata.startedAt,
    businessClassification: classification,
    plannedWorkflowSteps: selectedSteps,
  });

  await onProgress({
    type: "started",
    label: classification.requiresTechnicalPlanning
      ? "Building your founder blueprint and technical delivery plan"
      : "Building your founder blueprint around the real business model",
    state,
    plannedSteps: selectedSteps,
  });

  return runStepsAndSynthesis(state, selectedSteps, onProgress);
}
