import { Annotation } from "@langchain/langgraph";
import type {
  ArchitectureOutput,
  BusinessPlanOutput,
  CodePlanOutput,
  ProductPlanOutput,
  FounderSynthesisOutput,
  ReportReviewOutput,
  ResearchOutput,
  ValidationOutput,
  WorkflowError,
  WorkflowMetadata,
  WorkflowStatus,
} from "@/src/lib/types/workflow";

export const workflowState = Annotation.Root({
  projectId: Annotation<string>(),
  userId: Annotation<string>(),
  idea: Annotation<string>(),
  industry: Annotation<string>(),
  targetAudience: Annotation<string>(),
  businessModel: Annotation<string>(),
  country: Annotation<string>(),
  city: Annotation<string>(),
  budget: Annotation<string>(),
  businessPlan: Annotation<BusinessPlanOutput | null>(),
  founderSynthesis: Annotation<FounderSynthesisOutput | null>(),
  reportReview: Annotation<ReportReviewOutput | null>(),
  research: Annotation<ResearchOutput | null>(),
  productPlan: Annotation<ProductPlanOutput | null>(),
  validation: Annotation<ValidationOutput | null>(),
  architecture: Annotation<ArchitectureOutput | null>(),
  codePlan: Annotation<CodePlanOutput | null>(),
  liveMarketResearch: Annotation<Record<string, unknown> | null>(),
  errors: Annotation<WorkflowError[]>(),
  metadata: Annotation<WorkflowMetadata>(),
});

export type WorkflowState = typeof workflowState.State;
export type WorkflowStateUpdate = typeof workflowState.Update;

export const workflowStatusOrder: WorkflowStatus[] = [
  "idle",
  "research_completed",
  "product_completed",
  "validation_completed",
  "architecture_completed",
  "code_completed",
  "saving",
  "completed",
  "failed",
];
