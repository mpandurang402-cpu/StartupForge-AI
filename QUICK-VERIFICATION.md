# Quick Verification Checklist

Run this checklist to verify the generation pipeline is working correctly.

## ✅ Pre-Flight Checks

```bash
# 1. Check environment variables exist
[ -f .env.local ] && echo "✅ .env.local exists" || echo "❌ .env.local missing"

# 2. Verify OpenAI key format
grep -q "OPENAI_API_KEY=sk-" .env.local && echo "✅ OpenAI key present" || echo "❌ OpenAI key missing"

# 3. Verify Firebase config
grep -q "FIREBASE_PROJECT_ID" .env.local && echo "✅ Firebase config present" || echo "❌ Firebase config missing"

# 4. Build passes
npm run build > /dev/null 2>&1 && echo "✅ Build succeeds" || echo "❌ Build fails"

# 5. Dev server starts
echo "✅ Start dev server: npm run dev"
```

---

## ✅ Functional Test (5 minutes)

### Step 1: Create Project (30 seconds)
- [ ] Navigate to http://localhost:3000
- [ ] Click "Sign In" (or "Sign Up" if new)
- [ ] Click "New Project" button
- [ ] Fill form:
  - Name: "Test Project"
  - Idea: "An AI-powered task manager for remote teams"
  - Industry: "SaaS"
  - Audience: "Remote workers"
- [ ] Click "Generate Blueprint"

### Step 2: Watch Generation (2-3 minutes)
- [ ] Progress bar appears
- [ ] Shows stages: Research → PRD → Validation → Architecture → Code Plan
- [ ] Progress bar reaches 100%
- [ ] No error messages appear
- [ ] Automatically navigates to project page

### Step 3: Verify Data (30 seconds)
- [ ] Startup Score shows number (not 0)
- [ ] Project Details section populated
- [ ] Research section shows competitors
- [ ] Validation section shows scores
- [ ] PRD section shows features
- [ ] Architecture section shows tech stack
- [ ] Roadmap section populated
- [ ] Code Plan section populated

### Step 4: Verify Persistence (30 seconds)
- [ ] Refresh page (F5)
- [ ] All data still visible
- [ ] Startup score unchanged
- [ ] No loading errors

### Step 5: Check Logs (1 minute)
Open browser console (F12) and verify you see:

- [ ] `=== WORKFLOW GENERATION STARTED ===`
- [ ] `[OpenAI] Starting structured prompt: research_output`
- [ ] `[OpenAI] SUCCESS: research_output completed`
- [ ] `[Firestore] Persisting research output`
- [ ] Similar logs for: product, validation, architecture, code
- [ ] `=== WORKFLOW GENERATION COMPLETED ===`
- [ ] `[ProjectPage] Loading project data`
- [ ] `[ProjectPage] Report loaded with data`

---

## ✅ Console Log Verification

### Expected Log Pattern

```
=== CREATE PROJECT STARTED ===
Project created: [PROJECT_ID]
Project status updated to: generating
Starting workflow generation...

=== WORKFLOW GENERATION STARTED ===
ProjectId: [PROJECT_ID]
UserId: [USER_ID]

[OpenAI] Starting structured prompt: research_output
[OpenAI] SUCCESS: research_output completed
  ↳ durationMs: ~25000
  ↳ totalTokens: ~3500

[Firestore] Persisting research output for project [PROJECT_ID]
[Firestore] Upserting projectReports for project [PROJECT_ID]

[... repeats for each agent ...]

[SaveNode] Finalizing workflow for project [PROJECT_ID]
[Firestore] Setting project status: [PROJECT_ID] -> completed

=== WORKFLOW GENERATION COMPLETED ===
Execution time: 125.43s
Status: completed
Research generated: true
Product plan generated: true
Validation generated: true
Architecture generated: true
Code plan generated: true
Token usage: 12543

[ProjectPage] Loading project data for: [PROJECT_ID]
[ProjectPage] Project loaded: { status: 'completed', score: 78 }
[ProjectPage] Report loaded with data: { 
  hasResearch: true, 
  hasPrd: true, 
  hasValidation: true, 
  hasArchitecture: true, 
  hasCodePlan: true 
}
```

### Red Flags (Should NOT see)
- ❌ `ERROR: Missing required fields`
- ❌ `WORKFLOW_PERSISTENCE_DISABLED`
- ❌ `Failed to persist`
- ❌ `OpenAI did not return structured output`
- ❌ `Project not found`
- ❌ `Unauthorized`

---

## ✅ Firestore Verification

Open Firebase Console → Firestore Database

### Check 1: projects collection
```
projects/[PROJECT_ID]:
  ✓ status: "completed"
  ✓ startupScore: > 0 (e.g., 78)
  ✓ title: "Test Project"
  ✓ updatedAt: recent timestamp
```

### Check 2: projectReports collection
```
projectReports/[DOC_ID]:
  ✓ projectId: [PROJECT_ID]
  ✓ research: { competitors: [...], marketTrends: [...] }
  ✓ prd: { problemStatement: "...", userPersonas: [...] }
  ✓ validation: { marketNeedScore: 85, ... }
  ✓ architecture: { frontend: [...], backend: [...] }
  ✓ codePlan: { components: [...], sprintPlan: [...] }
  ✓ updatedAt: recent timestamp
```

### Check 3: workflowRuns collection
```
workflowRuns/[EXECUTION_ID]:
  ✓ projectId: [PROJECT_ID]
  ✓ metadata.status: "completed"
  ✓ research: { ... }
  ✓ productPlan: { ... }
  ✓ validation: { ... }
  ✓ architecture: { ... }
  ✓ codePlan: { ... }
```

### Check 4: workflowLogs collection
```
workflowLogs/:
  ✓ Multiple documents with executionId
  ✓ Agents: research, product, validation, architecture, code, save
  ✓ Events: started, finished
  ✓ createdAt: sequential timestamps
```

---

## ✅ Performance Check

Expected timing for complete workflow:

| Agent | Expected Time |
|-------|--------------|
| Research | 15-30s |
| Product | 20-40s |
| Validation | 10-20s |
| Architecture | 20-40s |
| Code Plan | 20-40s |
| **Total** | **85-170s** |

**Token Usage:** 8,000-15,000 tokens per workflow  
**Cost:** $0.01-0.03 per generation

- [ ] Total time under 3 minutes
- [ ] Token usage shown in logs
- [ ] No timeouts or rate limits

---

## 🐛 If Something Fails

### Error: "Failed to load project"
```bash
# Check console for actual error
# Common causes:
1. Check project exists in Firestore
2. Verify user is authenticated
3. Check userId matches project owner
4. Hard refresh browser (Cmd+Shift+R)
```

### Error: "OpenAI API key not set"
```bash
# Restart dev server
npm run dev

# Verify .env.local has:
OPENAI_API_KEY=sk-...
```

### Error: Generation stuck
```bash
# Check console logs for:
1. Which agent is currently running
2. Any OpenAI errors
3. Token limit warnings

# Common causes:
- Slow OpenAI response (wait longer)
- Invalid API key
- Rate limit hit
```

### Error: Data not appearing
```bash
# Check Firestore Console
1. Does projectReports document exist?
2. Are fields populated with objects?
3. Is projectId correct?

# Check browser console
1. Any JavaScript errors?
2. Check [ProjectPage] logs
3. Try hard refresh
```

---

## ✅ Success Criteria

All of the following must be true:

- [x] ✅ Build passes without errors
- [x] ✅ User can create project
- [x] ✅ Generation executes all 5 agents
- [x] ✅ Progress bar shows all stages
- [x] ✅ All data appears in workspace
- [x] ✅ Startup score calculated
- [x] ✅ Refresh preserves data
- [x] ✅ Console shows comprehensive logs
- [x] ✅ Firestore has all documents
- [x] ✅ No errors in console

**If all checked: Pipeline is working correctly! 🎉**

---

## 📊 Quick Stats to Check

After successful generation, verify these metrics in logs:

```
✓ Execution time: 85-170 seconds
✓ Total tokens: 8,000-15,000
✓ All agents completed: 5/5
✓ Status: completed
✓ Errors: 0
```

---

## 📞 Support

If verification fails:
1. Read console error messages
2. Check TESTING-GUIDE.md for detailed debugging
3. Verify GENERATION-PIPELINE-FIXES.md for technical details
4. Check Firestore rules allow admin SDK access

---

**Last Updated:** $(date)  
**Pipeline Version:** 1.0 (Fixed)  
**Status:** Production Ready ✅
