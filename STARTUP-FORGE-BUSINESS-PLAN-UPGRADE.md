# Startup Forge AI — Business Planning Upgrade

## What changed

- Added business-model, country, city and optional budget inputs to project creation.
- India is the default market; users can enter another country.
- Added automatic business-model classification as an option, plus physical retail, food/hospitality, manufacturing, services, e-commerce, SaaS/digital, marketplace and hybrid choices.
- Added a structured Business Feasibility & Financial Planning Agent to the existing research stage, preserving the existing workflow step contract and progress stream.
- Added structured output for one-time setup costs, monthly operating costs, total initial investment, location strategy, staffing, operations, compliance checks, revenue assumptions, break-even, risks, assumptions and data limitations.
- Persisted the business plan in `projectReports`, `projectWorkflowArtifacts` and project memory.
- Added a business plan summary to the project overview.
- Updated research instructions to prohibit fabricated live market facts when evidence is unavailable.

## Country and estimate rules

- Country defaults to India and currency should be INR unless another country is selected.
- Cost figures are planning ranges, not vendor quotations or verified current market prices.
- Local rent, licences, tax and compliance must be verified for the specific city/state/country before launch.
- No property availability is claimed. The output provides location criteria and indicative rent assumptions only.

## Files changed

- `components/dashboard/create-project-modal.tsx`
- `types/project.ts`
- `services/project.service.ts`
- `app/api/workflow/generate/route.ts`
- `app/dashboard/projects/[projectId]/page.tsx`
- `src/lib/types/workflow.ts`
- `src/lib/workflow/state.ts`
- `src/lib/workflow/executor.ts`
- `src/lib/workflow/nodes.ts`
- `src/lib/workflow/firestore.ts`
- `src/lib/agents/research.agent.ts`
- `src/lib/agents/business-plan.agent.ts` (new)
- `src/lib/prompts/research.prompt.ts`
- `src/lib/prompts/business-plan.prompt.ts` (new)

## Validation status

A full TypeScript/build check could not be completed in this environment because the extracted archive does not include installed project dependencies. Run `npm install` and then `npm run build` in the project directory. Resolve any build errors before deploying.

## Recommended test cases

1. Bengali sweets retail shop in Pune, India, with a stated budget: verify premises, rent, fit-out, equipment, initial inventory, staff, food compliance, monthly costs and break-even.
2. SaaS product in India: verify software/hosting/staff/customer acquisition costs and ensure no shop rent is generated.
3. Manufacturing unit in another country: verify currency and local-market assumptions change with the selected country.
4. Service business with no city specified: verify the report states what city-specific costs remain unverified.
5. Any business with no budget: verify the agent states assumptions instead of inventing a user budget.
