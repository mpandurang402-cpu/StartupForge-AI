export type ProjectStatus = 'draft' | 'generating' | 'completed' | 'failed';

export interface Project {
  projectId: string;
  userId: string;
  title: string;
  idea: string;
  industry: string;
  targetAudience: string;
  businessModel?: string;
  country?: string;
  city?: string;
  budget?: string;
  status: ProjectStatus;
  startupScore: number;
  createdAt: Date;
  updatedAt: Date;
  isArchived?: boolean;
}

export interface ProjectReport {
  reportId: string;
  projectId: string;
  userId: string;
  research: any; // ResearchOutput object
  validation: any; // ValidationOutput object
  prd: any; // ProductPlanOutput object
  architecture: any; // ArchitectureOutput object
  roadmap: any; // Array or developmentRoadmap
  database: any; // Array or databaseDesign
  apiDesign: any; // Array or apiDesign
  codePlan: any; // CodePlanOutput object
  businessPlan?: any; // Business feasibility and financial plan
  founderSynthesis?: any; // Cross-agent founder narrative and decisions
  reportReview?: any; // Independent quality review
  liveMarketResearch?: any; // Web-backed market research captured by founder
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectChat {
  messageId: string;
  projectId: string;
  userId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: Date;
}

export interface CreateProjectInput {
  title: string;
  idea: string;
  industry: string;
  targetAudience: string;
  businessModel?: string;
  country?: string;
  city?: string;
  budget?: string;
}

export interface UpdateProjectInput {
  title?: string;
  idea?: string;
  industry?: string;
  targetAudience?: string;
  businessModel?: string;
  country?: string;
  city?: string;
  budget?: string;
  status?: ProjectStatus;
  startupScore?: number;
  isArchived?: boolean;
}
