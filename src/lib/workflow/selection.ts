import type { WorkflowStep } from "@/src/lib/types/workflow";

export interface BusinessClassificationInput {
  idea?: string;
  industry?: string;
  businessModel?: string;
}

export interface BusinessClassification {
  category: "technology" | "physical" | "service" | "hybrid" | "other";
  requiresTechnicalPlanning: boolean;
  explanation: string;
}

const TECH_INDUSTRIES = /\b(it|information technology|software|saas|ai|artificial intelligence|machine learning|fintech|healthtech|edtech|martech|cybersecurity|cloud computing|developer tools|deep tech|software development)\b/i;
const DIGITAL_MODELS = /\b(saas|software as a service|software product|digital product|app as a service|marketplace|online marketplace|digital marketplace|platform business|technology platform|mobile application product)\b/i;
const CORE_TECH_IDEA = /\b(build|develop|launch|create|sell|license|provide|offer)\b.{0,100}\b(software|mobile app|web app|application|saas|api platform|online marketplace|digital platform|ai platform|technology platform|cloud platform|developer platform|software platform)\b|\b(software|mobile app|web app|saas|online marketplace|digital platform|ai platform|cloud platform)\b.{0,100}\b(for customers|for businesses|as a product|subscription|licensed product|paying users)\b/i;
const PHYSICAL_FIRST = /\b(sweet shop|sweets store|retail store|physical store|restaurant|cafe|coffee shop|cloud kitchen|salon|gym|fitness studio|clinic|hospital|workshop|service centre|service center|manufacturing unit|factory|warehouse|hotel|coworking space|franchise outlet|bakery|grocery store|supermarket|shop|storefront|commercial facility|recycling plant|production unit|farm|EV charging station)\b/i;
const SERVICE_FIRST = /\b(service business|consulting firm|consultancy|digital agency|marketing agency|repair service|home services|professional services|staffing agency|logistics service|delivery service|training provider|education services)\b/i;
const PHYSICAL_MODELS = /\b(physical retail|retail|restaurant|food service|hospitality|manufacturing|franchise|brick and mortar|brick-and-mortar|physical store)\b/i;
const SUPPORTING_DIGITAL = /\b(app|application|online ordering|website|digital dashboard|booking platform|loyalty app|internal software|technology enabled|tech-enabled|AI-powered operations)\b/i;

export function classifyBusiness(input: BusinessClassificationInput): BusinessClassification {
  const idea = input.idea ?? "";
  const industry = (input.industry ?? "").replace(/[_-]/g, " ");
  const model = (input.businessModel ?? "").replace(/[_-]/g, " ");
  const combinedIdea = `${idea} ${model}`;

  const physicalFirst = PHYSICAL_FIRST.test(combinedIdea) || PHYSICAL_MODELS.test(model);
  const serviceFirst = SERVICE_FIRST.test(combinedIdea);
  const explicitDigitalModel = DIGITAL_MODELS.test(model);
  const techIndustry = TECH_INDUSTRIES.test(industry);
  const coreTechIdea = CORE_TECH_IDEA.test(idea);

  // A booking app, ordering site, CRM or internal dashboard supports an operating
  // business; it does not make that venture an IT product company.
  // Technical architecture and code planning run only when software is the core offer.
  const requiresTechnicalPlanning = explicitDigitalModel || (!physicalFirst && (techIndustry || coreTechIdea));

  if (requiresTechnicalPlanning) {
    return {
      category: "technology",
      requiresTechnicalPlanning: true,
      explanation: "The core product is software or a digital technology service. Technical architecture and an implementation-ready code plan are included.",
    };
  }

  if (physicalFirst && SUPPORTING_DIGITAL.test(idea)) {
    return {
      category: "hybrid",
      requiresTechnicalPlanning: false,
      explanation: "This is an operating business supported by digital tools. The plan focuses on commercial operations; a full software build plan is not added unless software becomes the core product.",
    };
  }

  if (physicalFirst) {
    return {
      category: "physical",
      requiresTechnicalPlanning: false,
      explanation: "This is primarily a location-based or physical business. Agents focus on market, premises, operations, staffing, finance and launch readiness.",
    };
  }

  if (serviceFirst) {
    return {
      category: "service",
      requiresTechnicalPlanning: false,
      explanation: "This is a service-led business. The workflow prioritises service design, delivery capacity, staffing, pricing and customer acquisition.",
    };
  }

  if (techIndustry) {
    return {
      category: "technology",
      requiresTechnicalPlanning: true,
      explanation: "The selected industry is technology-led, so technical architecture and code planning are included.",
    };
  }

  return {
    category: "other",
    requiresTechnicalPlanning: false,
    explanation: "The idea is not clearly a software product. Technical planning is omitted unless the founder defines software as the core offering.",
  };
}

export function getWorkflowStepsForBusiness(
  input: BusinessClassificationInput,
  requestedSteps?: WorkflowStep[]
): WorkflowStep[] {
  const classification = classifyBusiness(input);
  const baseSteps: WorkflowStep[] = classification.requiresTechnicalPlanning
    ? ["research", "product", "validation", "architecture", "code"]
    : ["research", "product", "validation"];

  if (!requestedSteps?.length) return baseSteps;
  return requestedSteps.filter((step) => baseSteps.includes(step));
}
