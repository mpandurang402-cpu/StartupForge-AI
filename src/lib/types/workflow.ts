import { z } from "zod";

export const workflowSteps = [
  "research",
  "product",
  "validation",
  "architecture",
  "code",
] as const;

export type WorkflowStep = (typeof workflowSteps)[number];

export type WorkflowStatus =
  | "idle"
  | "research_completed"
  | "product_completed"
  | "validation_completed"
  | "architecture_completed"
  | "code_completed"
  | "saving"
  | "completed"
  | "failed";

export const CompetitorSchema = z.object({
  name: z.string(),
  description: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  pricing: z.string(),
  positioning: z.string(),
  opportunityToExploit: z.string(),
  responseStrategy: z.string(),
});

export const ResearchSchema = z.object({
  competitors: z.array(CompetitorSchema),
  marketTrends: z.array(z.string()),
  opportunities: z.array(z.string()),
  painPoints: z.array(z.string()),
  pricing: z.array(
    z.object({
      model: z.string(),
      range: z.string(),
      notes: z.string(),
    })
  ),
  risks: z.array(z.string()),
  industrySummary: z.string(),
  marketThesis: z.string(),
  customerInsight: z.string(),
  categoryWhiteSpace: z.string(),
  goToMarketHooks: z.array(z.string()),
  validationExperiments: z.array(z.string()),
});


export const BusinessPlanSchema = z.object({
  businessType: z.string(),
  country: z.string(),
  currency: z.string(),
  executiveSummary: z.string(),
  locationPlan: z.object({
    required: z.boolean(),
    recommendedCity: z.string(),
    preferredAreas: z.array(z.string()),
    siteSelectionCriteria: z.array(z.string()),
    spaceRequirement: z.string(),
    rentEstimate: z.string(),
    caveats: z.array(z.string()),
  }),
  startupCosts: z.array(z.object({ item: z.string(), lowEstimate: z.number(), highEstimate: z.number(), notes: z.string() })),
  monthlyCosts: z.array(z.object({ item: z.string(), lowEstimate: z.number(), highEstimate: z.number(), notes: z.string() })),
  revenueAssumptions: z.array(z.string()),
  revenueModel: z.object({
    volumeLabel: z.string(),
    volume: z.number().min(0),
    revenueLabel: z.string(),
    revenuePerUnit: z.number().min(0),
    periodsPerMonth: z.number().min(0).max(31),
    periodLabel: z.string(),
    grossMarginPercent: z.number().min(0).max(100),
    assumptions: z.array(z.string()),
  }),
  breakEvenAnalysis: z.object({ monthlyFixedCost: z.string(), contributionMargin: z.string(), breakEvenSales: z.string(), paybackPeriod: z.string() }),
  staffingAndOperations: z.array(z.string()),
  licensesAndCompliance: z.array(z.string()),
  risks: z.array(z.string()),
  assumptions: z.array(z.string()),
  dataLimitations: z.array(z.string()),
  founderPitch: z.string(),
  customerPromise: z.string(),
  whyNow: z.string(),
  unfairAdvantage: z.string(),
  launchPhases: z.array(z.object({
    phase: z.string(),
    timeline: z.string(),
    objective: z.string(),
    actions: z.array(z.string()),
    successSignal: z.string(),
  })),
  founderNextMoves: z.array(z.string()),
});

export type BusinessPlanOutput = z.infer<typeof BusinessPlanSchema>;



export const FounderSynthesisSchema = z.object({
  narrativeTitle: z.string(),
  openingHook: z.string(),
  opportunityNarrative: z.string(),
  marketPositioning: z.string(),
  customerExperience: z.string(),
  businessModelStory: z.string(),
  strategicPillars: z.array(z.object({
    title: z.string(),
    rationale: z.string(),
    founderAction: z.string(),
    proofSignal: z.string(),
  })),
  operatingModel: z.array(z.object({
    area: z.string(),
    approach: z.string(),
    keyDependencies: z.array(z.string()),
    firstDecision: z.string(),
  })),
  financialNarrative: z.string(),
  locationStrategyNarrative: z.string(),
  defensibilityNarrative: z.string(),
  founderDecisions: z.array(z.object({
    decision: z.string(),
    options: z.array(z.string()),
    recommendedPath: z.string(),
    rationale: z.string(),
    validationStep: z.string(),
  })),
  first90Days: z.array(z.object({
    period: z.string(),
    milestone: z.string(),
    actions: z.array(z.string()),
    successMetric: z.string(),
  })),
  investorNarrative: z.string(),
  immediateNextActions: z.array(z.string()),
});

export const ReportReviewSchema = z.object({
  overallQualityScore: z.number().min(0).max(100),
  publishable: z.boolean(),
  dimensionScores: z.object({
    specificity: z.number().min(0).max(100),
    completeness: z.number().min(0).max(100),
    crossAgentCoherence: z.number().min(0).max(100),
    evidenceDiscipline: z.number().min(0).max(100),
    actionability: z.number().min(0).max(100),
  }),
  strengths: z.array(z.string()),
  criticalGaps: z.array(z.string()),
  genericOrRepetitiveStatements: z.array(z.string()),
  contradictions: z.array(z.string()),
  unsupportedClaims: z.array(z.string()),
  revisionInstructions: z.array(z.string()),
  reviewSummary: z.string(),
});

export const ProductPersonaSchema = z.object({
  name: z.string(),
  role: z.string(),
  goals: z.array(z.string()),
  pains: z.array(z.string()),
  behaviors: z.array(z.string()),
});

export const UserStorySchema = z.object({
  asA: z.string(),
  iWant: z.string(),
  soThat: z.string(),
  priority: z.enum(["high", "medium", "low"]),
});

export const ProductPlanSchema = z.object({
  problemStatement: z.string(),
  userPersonas: z.array(ProductPersonaSchema),
  userStories: z.array(UserStorySchema),
  mvpFeatures: z.array(z.string()),
  futureFeatures: z.array(z.string()),
  revenueModel: z.array(z.string()),
  successMetrics: z.array(z.string()),
  productVision: z.string(),
  positioningStatement: z.string(),
  signatureExperience: z.string(),
  launchCampaignIdeas: z.array(z.string()),
  retentionLoops: z.array(z.string()),
});

// The validation agent returns human-readable 0–10 ratings. Workflow nodes
// normalize them to canonical 0–100 percentages before Firestore persistence.
export const ValidationSchema = z.object({
  marketNeedScore: z.number().min(0).max(10),
  competitionScore: z.number().min(0).max(10),
  feasibility: z.number().min(0).max(10),
  // Raw difficulty measure: higher means more complex. The overall rating uses its inverse (execution ease).
  technicalComplexity: z.number().min(0).max(10),
  revenuePotential: z.number().min(0).max(10),
  overallStartupScore: z.number().min(0).max(10),
  scoreConfidence: z.number().min(0).max(10),
  scoreRationale: z.object({
    marketNeed: z.string(),
    competitivePosition: z.string(),
    feasibility: z.string(),
    revenuePotential: z.string(),
    executionComplexity: z.string(),
    overall: z.string(),
  }),
  evidenceGaps: z.array(z.string()),
  recommendations: z.array(z.string()),
  founderVerdict: z.string(),
  strongestAdvantage: z.string(),
  biggestUnknown: z.string(),
  experimentsToRun: z.array(z.string()),
  milestoneToEarnNextScore: z.string(),
});

export type FolderNode = {
  name: string;
  purpose: string;
  children: FolderNode[];
};

export const FolderNodeSchema = z.lazy(() =>
  z.object({
    name: z.string(),
    purpose: z.string(),
    children: z.array(FolderNodeSchema).default([]),
  })
) as z.ZodType<FolderNode>;

export const ApiRouteSchema = z.object({
  path: z.string(),
  method: z.string(),
  purpose: z.string(),
  request: z.string(),
  response: z.string(),
});

export const DatabaseCollectionSchema = z.object({
  collection: z.string(),
  purpose: z.string(),
  fields: z.array(z.string()),
  indexes: z.array(z.string()).default([]),
});

export const ArchitectureSchema = z.object({
  frontend: z.array(z.string()),
  backend: z.array(z.string()),
  database: z.array(z.string()),
  authentication: z.array(z.string()),
  hosting: z.array(z.string()),
  infrastructure: z.array(z.string()),
  security: z.array(z.string()),
  scalability: z.array(z.string()),
  folderStructure: z.array(FolderNodeSchema),
  apiDesign: z.array(ApiRouteSchema),
  databaseDesign: z.array(DatabaseCollectionSchema),
});

export const CodePlanSchema = z.object({
  projectStructure: z.array(z.string()),
  components: z.array(z.string()),
  apiRoutes: z.array(z.string()),
  firestoreCollections: z.array(z.string()),
  developmentRoadmap: z.array(z.string()),
  sprintPlan: z.array(
    z.object({
      sprint: z.string(),
      duration: z.string(),
      focus: z.string(),
      deliverables: z.array(z.string()),
    })
  ),
  estimatedTimeline: z.string(),
  starterBoilerplatePlan: z.array(z.string()),
});

export const ChatRouterSchema = z.object({
  route: z.enum(["research", "architecture", "product", "code", "general"]),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
});

export const WorkflowErrorSchema = z.object({
  agent: z.string(),
  message: z.string(),
  retryCount: z.number().int().min(0),
  timestamp: z.string(),
});

export const WorkflowUsageSchema = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative(),
});

export const WorkflowMetadataSchema = z.object({
  status: z.enum([
    "idle",
    "research_completed",
    "product_completed",
    "validation_completed",
    "architecture_completed",
    "code_completed",
    "saving",
    "completed",
    "failed",
  ]),
  currentStep: z.enum(workflowSteps).nullable(),
  executionId: z.string(),
  startedAt: z.string(),
  updatedAt: z.string(),
  retryCount: z.number().int().nonnegative(),
  tokenUsage: z
    .object({
      inputTokens: z.number().int().nonnegative().default(0),
      outputTokens: z.number().int().nonnegative().default(0),
      totalTokens: z.number().int().nonnegative().default(0),
    })
    .default({ inputTokens: 0, outputTokens: 0, totalTokens: 0 }),
});

export const WorkflowStateSnapshotSchema = z.object({
  projectId: z.string(),
  userId: z.string(),
  idea: z.string(),
  industry: z.string().default(""),
  targetAudience: z.string().default(""),
  businessModel: z.string().default(""),
  country: z.string().default("India"),
  city: z.string().default(""),
  budget: z.string().default(""),
  businessPlan: BusinessPlanSchema.nullable().default(null),
  founderSynthesis: FounderSynthesisSchema.nullable().default(null),
  reportReview: ReportReviewSchema.nullable().default(null),
  research: ResearchSchema.nullable(),
  productPlan: ProductPlanSchema.nullable(),
  validation: ValidationSchema.nullable(),
  architecture: ArchitectureSchema.nullable(),
  codePlan: CodePlanSchema.nullable(),
  liveMarketResearch: z.record(z.unknown()).nullable().default(null),
  errors: z.array(WorkflowErrorSchema),
  metadata: WorkflowMetadataSchema,
});

export type FounderSynthesisOutput = z.infer<typeof FounderSynthesisSchema>;
export type ReportReviewOutput = z.infer<typeof ReportReviewSchema>;
export type ResearchOutput = z.infer<typeof ResearchSchema>;
export type ProductPlanOutput = z.infer<typeof ProductPlanSchema>;
export type ValidationOutput = z.infer<typeof ValidationSchema>;
export type ArchitectureOutput = z.infer<typeof ArchitectureSchema>;
export type CodePlanOutput = z.infer<typeof CodePlanSchema>;
export type ChatRouterOutput = z.infer<typeof ChatRouterSchema>;
export type WorkflowError = z.infer<typeof WorkflowErrorSchema>;
export type WorkflowUsage = z.infer<typeof WorkflowUsageSchema>;
export type WorkflowMetadata = z.infer<typeof WorkflowMetadataSchema>;
export type WorkflowStateSnapshot = z.infer<typeof WorkflowStateSnapshotSchema>;

export interface AgentRunContext {
  projectId: string;
  userId: string;
  idea: string;
  industry?: string;
  targetAudience?: string;
  businessModel?: string;
  country?: string;
  city?: string;
  budget?: string;
  regenerate?: boolean;
}

export interface BusinessPlanAgentInput extends AgentRunContext {
  research?: ResearchOutput | null;
  productPlan?: ProductPlanOutput | null;
  validation?: ValidationOutput | null;
  architecture?: ArchitectureOutput | null;
  liveMarketResearch?: Record<string, unknown> | null;
}

export interface ResearchAgentInput extends AgentRunContext {
  memory?: string;
}

export interface ProductAgentInput extends AgentRunContext {
  research?: ResearchOutput | null;
  memory?: string;
}

export interface ValidationAgentInput extends AgentRunContext {
  research?: ResearchOutput | null;
  productPlan?: ProductPlanOutput | null;
}

export interface ArchitectureAgentInput extends AgentRunContext {
  research?: ResearchOutput | null;
  productPlan?: ProductPlanOutput | null;
  validation?: ValidationOutput | null;
}

export interface CodeAgentInput extends AgentRunContext {
  research?: ResearchOutput | null;
  productPlan?: ProductPlanOutput | null;
  validation?: ValidationOutput | null;
  architecture?: ArchitectureOutput | null;
}

export interface WorkflowAgentResult<T> {
  data: T;
  usage: WorkflowUsage;
}

export interface ChatContextBundle {
  projectId: string;
  userId: string;
  idea: string;
  research?: ResearchOutput | null;
  productPlan?: ProductPlanOutput | null;
  validation?: ValidationOutput | null;
  architecture?: ArchitectureOutput | null;
  codePlan?: CodePlanOutput | null;
  history: Array<{
    role: "user" | "assistant" | "system";
    content: string;
    createdAt: string;
  }>;
  route: ChatRouterOutput["route"];
}
