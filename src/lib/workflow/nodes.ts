import { runBusinessPlanAgent } from "@/src/lib/agents/business-plan.agent";
import { normalizeScoreForStorage } from "@/src/lib/utils/score";
import { runCodePlanningAgent } from "@/src/lib/agents/code.agent";
import { runTechnicalArchitectAgent } from "@/src/lib/agents/architecture.agent";
import { runProductManagerAgent } from "@/src/lib/agents/product.agent";
import { runResearchAgent } from "@/src/lib/agents/research.agent";
import { runValidationAgent } from "@/src/lib/agents/validation.agent";
import { runFounderSynthesisAgent } from "@/src/lib/agents/founder-synthesis.agent";
import { runReportCriticAgent } from "@/src/lib/agents/report-critic.agent";
import {
  persistArchitectureOutput,
  persistBusinessPlanOutput,
  persistCodePlanOutput,
  persistProductOutput,
  persistResearchOutput,
  persistValidationOutput,
  persistSynthesisOutput,
  persistWorkflowMetadata,
  saveProjectMemory,
  setWorkflowProjectStatus,
} from "@/src/lib/workflow/firestore";
import { writeWorkflowLog } from "@/src/lib/workflow/logger";
import type { WorkflowState } from "@/src/lib/workflow/state";
import type { WorkflowStep } from "@/src/lib/types/workflow";
import { classifyBusiness } from "@/src/lib/workflow/selection";

type NodeName = WorkflowStep | "save";

function createErrorRecord(agent: string, error: unknown, retryCount: number) {
  return {
    agent,
    message: error instanceof Error ? error.message : String(error),
    retryCount,
    timestamp: new Date().toISOString(),
  };
}

async function executeWithRetry<T>(runner: () => Promise<T>): Promise<{ result?: T; error?: unknown; retryCount: number }> {
  let retryCount = 0;

  try {
    return { result: await runner(), retryCount };
  } catch (firstError) {
    retryCount = 1;

    try {
      return { result: await runner(), retryCount };
    } catch (secondError) {
      return { error: secondError, retryCount };
    }
  }
}

async function finalizeAgentStep(
  state: WorkflowState,
  agent: NodeName,
  status: string,
  usage: { inputTokens: number; outputTokens: number; totalTokens: number },
  durationMs: number
) {
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent,
    event: "finished",
    durationMs,
    usage,
    metadata: { status },
  });

  await persistWorkflowMetadata(state.projectId, state.userId, {
    ...state.metadata,
    status: status as WorkflowState["metadata"]["status"],
    currentStep: agent === "save" ? null : (agent as WorkflowStep),
    updatedAt: new Date().toISOString(),
    tokenUsage: {
      inputTokens: state.metadata.tokenUsage.inputTokens + usage.inputTokens,
      outputTokens: state.metadata.tokenUsage.outputTokens + usage.outputTokens,
      totalTokens: state.metadata.tokenUsage.totalTokens + usage.totalTokens,
    },
  });
}

export async function researchNode(state: WorkflowState) {
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "research",
    event: "started",
  });

  const execution = await executeWithRetry(() =>
    runResearchAgent({
      projectId: state.projectId,
      userId: state.userId,
      idea: state.idea, industry: state.industry, targetAudience: state.targetAudience,
      businessModel: state.businessModel, country: state.country, city: state.city, budget: state.budget,
    })
  );

  if (execution.error || !execution.result) {
    const errorRecord = createErrorRecord("research", execution.error, execution.retryCount);
    await writeWorkflowLog({
      projectId: state.projectId,
      userId: state.userId,
      executionId: state.metadata.executionId,
      agent: "research",
      event: "failed",
      error: errorRecord.message,
      metadata: errorRecord,
    });

    return {
      errors: [...state.errors, errorRecord],
      metadata: {
        ...state.metadata,
        status: "failed",
        currentStep: "research",
        retryCount: execution.retryCount,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  await persistResearchOutput(state.projectId, state.userId, execution.result.data);
  await finalizeAgentStep(state, "research", "research_completed", execution.result.usage, Date.now() - startedAt);


  return {
    research: execution.result.data,
    metadata: {
      ...state.metadata,
      status: "research_completed",
      currentStep: "research",
      retryCount: execution.retryCount,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + execution.result.usage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + execution.result.usage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + execution.result.usage.totalTokens,
      },
    },
  };
}

export async function productNode(state: WorkflowState) {
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "product",
    event: "started",
  });

  const execution = await executeWithRetry(() =>
    runProductManagerAgent({
      projectId: state.projectId,
      userId: state.userId,
      idea: state.idea,
      industry: state.industry,
      targetAudience: state.targetAudience,
      businessModel: state.businessModel,
      country: state.country,
      city: state.city,
      budget: state.budget,
      research: state.research,
    })
  );

  if (execution.error || !execution.result) {
    const errorRecord = createErrorRecord("product", execution.error, execution.retryCount);
    await writeWorkflowLog({
      projectId: state.projectId,
      userId: state.userId,
      executionId: state.metadata.executionId,
      agent: "product",
      event: "failed",
      error: errorRecord.message,
      metadata: errorRecord,
    });

    return {
      errors: [...state.errors, errorRecord],
      metadata: {
        ...state.metadata,
        status: "failed",
        currentStep: "product",
        retryCount: execution.retryCount,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  await persistProductOutput(state.projectId, state.userId, execution.result.data);
  await finalizeAgentStep(state, "product", "product_completed", execution.result.usage, Date.now() - startedAt);

  return {
    productPlan: execution.result.data,
    metadata: {
      ...state.metadata,
      status: "product_completed",
      currentStep: "product",
      retryCount: execution.retryCount,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + execution.result.usage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + execution.result.usage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + execution.result.usage.totalTokens,
      },
    },
  };
}

export async function validationNode(state: WorkflowState) {
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "validation",
    event: "started",
  });

  const execution = await executeWithRetry(() =>
    runValidationAgent({
      projectId: state.projectId,
      userId: state.userId,
      idea: state.idea,
      industry: state.industry,
      targetAudience: state.targetAudience,
      businessModel: state.businessModel,
      country: state.country,
      city: state.city,
      budget: state.budget,
      research: state.research,
      productPlan: state.productPlan,
    })
  );

  if (execution.error || !execution.result) {
    const errorRecord = createErrorRecord("validation", execution.error, execution.retryCount);
    await writeWorkflowLog({
      projectId: state.projectId,
      userId: state.userId,
      executionId: state.metadata.executionId,
      agent: "validation",
      event: "failed",
      error: errorRecord.message,
      metadata: errorRecord,
    });

    return {
      errors: [...state.errors, errorRecord],
      metadata: {
        ...state.metadata,
        status: "failed",
        currentStep: "validation",
        retryCount: execution.retryCount,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  // Preserve the validation agent's independently reasoned holistic rating.
  // Component scores are diagnostic dimensions, not inputs to a mechanical average.
  const scoreFields = [
    "marketNeedScore",
    "competitionScore",
    "feasibility",
    "technicalComplexity",
    "revenuePotential",
    "overallStartupScore",
    "scoreConfidence",
  ] as const;
  const calibratedValidation = { ...execution.result.data };
  for (const field of scoreFields) {
    calibratedValidation[field] = normalizeScoreForStorage(execution.result.data[field]);
  }

  await persistValidationOutput(state.projectId, state.userId, calibratedValidation);
  await finalizeAgentStep(state, "validation", "validation_completed", execution.result.usage, Date.now() - startedAt);

  return {
    validation: calibratedValidation,
    metadata: {
      ...state.metadata,
      status: "validation_completed",
      currentStep: "validation",
      retryCount: execution.retryCount,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + execution.result.usage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + execution.result.usage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + execution.result.usage.totalTokens,
      },
    },
  };
}

export async function architectureNode(state: WorkflowState) {
  const classification = classifyBusiness({ idea: state.idea, industry: state.industry, businessModel: state.businessModel });
  if (!classification.requiresTechnicalPlanning) {
    throw new Error("Technical architecture is only generated for software and IT-led ventures.");
  }
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "architecture",
    event: "started",
  });

  const execution = await executeWithRetry(() =>
    runTechnicalArchitectAgent({
      projectId: state.projectId,
      userId: state.userId,
      idea: state.idea,
      industry: state.industry,
      targetAudience: state.targetAudience,
      businessModel: state.businessModel,
      country: state.country,
      city: state.city,
      budget: state.budget,
      research: state.research,
      productPlan: state.productPlan,
      validation: state.validation,
    })
  );

  if (execution.error || !execution.result) {
    const errorRecord = createErrorRecord("architecture", execution.error, execution.retryCount);
    await writeWorkflowLog({
      projectId: state.projectId,
      userId: state.userId,
      executionId: state.metadata.executionId,
      agent: "architecture",
      event: "failed",
      error: errorRecord.message,
      metadata: errorRecord,
    });

    return {
      errors: [...state.errors, errorRecord],
      metadata: {
        ...state.metadata,
        status: "failed",
        currentStep: "architecture",
        retryCount: execution.retryCount,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  await persistArchitectureOutput(state.projectId, state.userId, execution.result.data);
  await finalizeAgentStep(state, "architecture", "architecture_completed", execution.result.usage, Date.now() - startedAt);

  return {
    architecture: execution.result.data,
    metadata: {
      ...state.metadata,
      status: "architecture_completed",
      currentStep: "architecture",
      retryCount: execution.retryCount,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + execution.result.usage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + execution.result.usage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + execution.result.usage.totalTokens,
      },
    },
  };
}

export async function codeNode(state: WorkflowState) {
  const classification = classifyBusiness({ idea: state.idea, industry: state.industry, businessModel: state.businessModel });
  if (!classification.requiresTechnicalPlanning) {
    throw new Error("Code planning is only generated when software or a digital product is central to the business.");
  }
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "code",
    event: "started",
  });

  const execution = await executeWithRetry(() =>
    runCodePlanningAgent({
      projectId: state.projectId,
      userId: state.userId,
      idea: state.idea,
      industry: state.industry,
      targetAudience: state.targetAudience,
      businessModel: state.businessModel,
      country: state.country,
      city: state.city,
      budget: state.budget,
      research: state.research,
      productPlan: state.productPlan,
      validation: state.validation,
      architecture: state.architecture,
    })
  );

  if (execution.error || !execution.result) {
    const errorRecord = createErrorRecord("code", execution.error, execution.retryCount);
    await writeWorkflowLog({
      projectId: state.projectId,
      userId: state.userId,
      executionId: state.metadata.executionId,
      agent: "code",
      event: "failed",
      error: errorRecord.message,
      metadata: errorRecord,
    });

    return {
      errors: [...state.errors, errorRecord],
      metadata: {
        ...state.metadata,
        status: "failed",
        currentStep: "code",
        retryCount: execution.retryCount,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  await persistCodePlanOutput(state.projectId, state.userId, execution.result.data);
  await finalizeAgentStep(state, "code", "code_completed", execution.result.usage, Date.now() - startedAt);

  return {
    codePlan: execution.result.data,
    metadata: {
      ...state.metadata,
      status: "code_completed",
      currentStep: "code",
      retryCount: execution.retryCount,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + execution.result.usage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + execution.result.usage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + execution.result.usage.totalTokens,
      },
    },
  };
}

export async function synthesisAndReviewNode(state: WorkflowState) {
  const startedAt = Date.now();
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "business_plan",
    event: "started",
    metadata: { phase: "full-context-business-feasibility" },
  });

  const businessExecution = await executeWithRetry(() => runBusinessPlanAgent({
    projectId: state.projectId,
    userId: state.userId,
    idea: state.idea,
    industry: state.industry,
    targetAudience: state.targetAudience,
    businessModel: state.businessModel,
    country: state.country || "India",
    city: state.city,
    budget: state.budget,
    research: state.research,
    productPlan: state.productPlan,
    validation: state.validation,
    architecture: state.architecture,
    liveMarketResearch: state.liveMarketResearch,
  }));

  if (businessExecution.error || !businessExecution.result) {
    const errorRecord = createErrorRecord("business_plan", businessExecution.error, businessExecution.retryCount);
    await writeWorkflowLog({ projectId: state.projectId, userId: state.userId, executionId: state.metadata.executionId, agent: "business_plan", event: "failed", error: errorRecord.message, metadata: errorRecord });
    return { ...state, errors: [...state.errors, errorRecord], metadata: { ...state.metadata, status: "failed" as const, updatedAt: new Date().toISOString() } };
  }

  const businessPlan = businessExecution.result.data;
  await persistBusinessPlanOutput(state.projectId, state.userId, businessPlan);
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "business_plan",
    event: "finished",
    durationMs: Date.now() - startedAt,
    usage: businessExecution.result.usage,
  });

  const completeContext = {
    venture: {
      projectId: state.projectId,
      idea: state.idea,
      industry: state.industry,
      targetAudience: state.targetAudience,
      businessModel: state.businessModel,
      country: state.country || "India",
      city: state.city,
      budget: state.budget,
      classification: classifyBusiness({ idea: state.idea, industry: state.industry, businessModel: state.businessModel }),
    },
    specialistFindings: {
      marketResearch: state.research,
      productAndExperience: state.productPlan,
      validation: state.validation,
      financialAndOperationalPlan: businessPlan,
      technicalArchitecture: state.architecture,
      technicalDeliveryPlan: state.codePlan,
      liveMarketResearch: state.liveMarketResearch,
    },
  };

  const firstSynthesis = await executeWithRetry(() => runFounderSynthesisAgent(completeContext));
  if (firstSynthesis.error || !firstSynthesis.result) {
    const errorRecord = createErrorRecord("founder_synthesis", firstSynthesis.error, firstSynthesis.retryCount);
    await writeWorkflowLog({ projectId: state.projectId, userId: state.userId, executionId: state.metadata.executionId, agent: "founder_synthesis", event: "failed", error: errorRecord.message, metadata: errorRecord });
    return { ...state, businessPlan, errors: [...state.errors, errorRecord], metadata: { ...state.metadata, status: "failed" as const, updatedAt: new Date().toISOString() } };
  }

  let founderSynthesis = firstSynthesis.result.data;
  let synthesisUsage = firstSynthesis.result.usage;
  let reviewExecution = await executeWithRetry(() => runReportCriticAgent({ ...completeContext, founderSynthesis }));
  if (reviewExecution.error || !reviewExecution.result) {
    const errorRecord = createErrorRecord("report_critic", reviewExecution.error, reviewExecution.retryCount);
    await writeWorkflowLog({ projectId: state.projectId, userId: state.userId, executionId: state.metadata.executionId, agent: "report_critic", event: "failed", error: errorRecord.message, metadata: errorRecord });
    return { ...state, businessPlan, founderSynthesis, errors: [...state.errors, errorRecord], metadata: { ...state.metadata, status: "failed" as const, updatedAt: new Date().toISOString() } };
  }

  let reportReview = reviewExecution.result.data;
  let reviewUsage = reviewExecution.result.usage;

  // One controlled rewrite pass: the critic's concrete feedback is fed back into synthesis.
  if (!reportReview.publishable || reportReview.overallQualityScore < 82 || reportReview.criticalGaps.length > 0) {
    const revision = await executeWithRetry(() => runFounderSynthesisAgent({
      ...completeContext,
      previousDraft: founderSynthesis,
      independentReview: reportReview,
      instruction: "Revise the previous draft to resolve the review findings. Keep supported content, replace generic sections, reconcile contradictions, and explicitly label remaining unknowns.",
    }));
    if (revision.result) {
      founderSynthesis = revision.result.data;
      synthesisUsage = {
        inputTokens: synthesisUsage.inputTokens + revision.result.usage.inputTokens,
        outputTokens: synthesisUsage.outputTokens + revision.result.usage.outputTokens,
        totalTokens: synthesisUsage.totalTokens + revision.result.usage.totalTokens,
      };
      const secondReview = await executeWithRetry(() => runReportCriticAgent({ ...completeContext, founderSynthesis, priorReview: reportReview }));
      if (secondReview.result) {
        reportReview = secondReview.result.data;
        reviewUsage = {
          inputTokens: reviewUsage.inputTokens + secondReview.result.usage.inputTokens,
          outputTokens: reviewUsage.outputTokens + secondReview.result.usage.outputTokens,
          totalTokens: reviewUsage.totalTokens + secondReview.result.usage.totalTokens,
        };
      }
    }
  }

  await persistSynthesisOutput(state.projectId, state.userId, founderSynthesis, reportReview);
  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "founder_synthesis_and_critic",
    event: "finished",
    durationMs: Date.now() - startedAt,
    usage: {
      inputTokens: businessExecution.result.usage.inputTokens + synthesisUsage.inputTokens + reviewUsage.inputTokens,
      outputTokens: businessExecution.result.usage.outputTokens + synthesisUsage.outputTokens + reviewUsage.outputTokens,
      totalTokens: businessExecution.result.usage.totalTokens + synthesisUsage.totalTokens + reviewUsage.totalTokens,
    },
    metadata: { qualityScore: reportReview.overallQualityScore, publishable: reportReview.publishable },
  });

  return {
    businessPlan,
    founderSynthesis,
    reportReview,
    metadata: {
      ...state.metadata,
      updatedAt: new Date().toISOString(),
      tokenUsage: {
        inputTokens: state.metadata.tokenUsage.inputTokens + businessExecution.result.usage.inputTokens + synthesisUsage.inputTokens + reviewUsage.inputTokens,
        outputTokens: state.metadata.tokenUsage.outputTokens + businessExecution.result.usage.outputTokens + synthesisUsage.outputTokens + reviewUsage.outputTokens,
        totalTokens: state.metadata.tokenUsage.totalTokens + businessExecution.result.usage.totalTokens + synthesisUsage.totalTokens + reviewUsage.totalTokens,
      },
    },
  };
}

export async function saveNode(state: WorkflowState) {
  console.log(`[SaveNode] Finalizing workflow for project ${state.projectId}`);
  
  // Update project status and startup score
  await setWorkflowProjectStatus(state.projectId, "completed", {
    aiGeneratedAt: new Date().toISOString(),
    workflowStatus: "completed",
    startupScore: state.validation?.overallStartupScore ?? 0,
  });

  // Save project memory for future chat context
  await saveProjectMemory(state.projectId, state.userId, {
    originalIdea: state.idea,
    businessContext: { industry: state.industry, targetAudience: state.targetAudience, businessModel: state.businessModel, country: state.country, city: state.city, budget: state.budget },
    businessPlan: state.businessPlan,
    founderSynthesis: state.founderSynthesis,
    reportReview: state.reportReview,
    research: state.research,
    productPlan: state.productPlan,
    validation: state.validation,
    architecture: state.architecture,
    codePlan: state.codePlan,
    liveMarketResearch: state.liveMarketResearch,
  });

  // Update metadata
  await persistWorkflowMetadata(state.projectId, state.userId, {
    ...state.metadata,
    status: "completed",
    currentStep: null,
    updatedAt: new Date().toISOString(),
  });

  await writeWorkflowLog({
    projectId: state.projectId,
    userId: state.userId,
    executionId: state.metadata.executionId,
    agent: "save",
    event: "finished",
    metadata: { status: "completed" },
  });

  console.log(`[SaveNode] Workflow completed successfully for project ${state.projectId}`);

  return {
    metadata: {
      ...state.metadata,
      status: "completed",
      currentStep: null,
      updatedAt: new Date().toISOString(),
    },
  };
}

export async function runWorkflowStep(step: WorkflowStep, state: WorkflowState) {
  switch (step) {
    case "research":
      return researchNode(state);
    case "product":
      return productNode(state);
    case "validation":
      return validationNode(state);
    case "architecture":
      return architectureNode(state);
    case "code":
      return codeNode(state);
    case "save":
      return saveNode(state);
    default:
      throw new Error(`Unknown workflow step: ${step}`);
  }
}
