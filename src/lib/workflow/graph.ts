import { END, START, StateGraph } from "@langchain/langgraph";
import { workflowState, type WorkflowState } from "@/src/lib/workflow/state";
import {
  architectureNode,
  codeNode,
  productNode,
  researchNode,
  saveNode,
  validationNode,
  synthesisAndReviewNode,
} from "@/src/lib/workflow/nodes";
import type { WorkflowStep } from "@/src/lib/types/workflow";
import { classifyBusiness } from "@/src/lib/workflow/selection";

let compiledWorkflow: any = null;

export function buildWorkflowGraph() {
  const graph = new StateGraph(workflowState)
    .addNode("research", researchNode)
    .addNode("product", productNode)
    .addNode("validation", validationNode)
    .addNode("architecture", architectureNode)
    .addNode("code", codeNode)
    .addNode("synthesis", synthesisAndReviewNode)
    .addNode("save", saveNode)
    .addEdge(START, "research")
    .addEdge("research", "product")
    .addEdge("product", "validation")
    .addConditionalEdges(
      "validation",
      (state: WorkflowState) =>
        classifyBusiness({ idea: state.idea, industry: state.industry, businessModel: state.businessModel }).requiresTechnicalPlanning
          ? "architecture"
          : "synthesis",
      { architecture: "architecture", synthesis: "synthesis" }
    )
    .addEdge("architecture", "code")
    .addEdge("code", "synthesis")
    .addEdge("synthesis", "save")
    .addEdge("save", END);

  return graph;
}

export function getCompiledWorkflowGraph() {
  if (!compiledWorkflow) {
    compiledWorkflow = buildWorkflowGraph().compile();
  }

  return compiledWorkflow;
}

export async function runWorkflowGraph(input: WorkflowState) {
  return getCompiledWorkflowGraph().invoke(input as any);
}

export const workflowStepOrder: WorkflowStep[] = ["research", "product", "validation", "architecture", "code"];
