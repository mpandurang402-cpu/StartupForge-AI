# Testing Guide - Generation Pipeline

## Prerequisites

1. **Environment Variables Setup**
   ```bash
   # .env.local must have:
   OPENAI_API_KEY=sk-...
   
   # Firebase Admin (one of these approaches):
   # Option 1: Service Account JSON
   FIREBASE_SERVICE_ACCOUNT_JSON='{"project_id":"...","private_key":"...","client_email":"..."}'
   
   # Option 2: Individual fields
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   
   # Frontend Firebase (public)
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

2. **Firestore Setup**
   - Create these collections (they'll be auto-created, but good to know):
     - `projects`
     - `projectReports`
     - `projectWorkflowArtifacts`
     - `workflowRuns`
     - `workflowLogs`
     - `projectMemory`
     - `projectChats`

3. **Start Development Server**
   ```bash
   npm run dev
   ```

---

## Test 1: Complete Generation Workflow

### Steps
1. Open http://localhost:3000
2. Sign in or create account
3. Click "New Project"
4. Fill in the form:
   - **Project Name**: "TaskMaster Pro"
   - **Startup Idea**: "A project management tool specifically designed for remote teams, featuring real-time collaboration, AI-powered task prioritization, and integrated video conferencing."
   - **Industry**: SaaS
   - **Target Audience**: "Remote teams and distributed companies"
5. Click "Generate Blueprint"
6. Watch the progress bar

### Expected Console Output

```
=== CREATE PROJECT STARTED ===
Project created: abc123xyz
Project status updated to: generating
Starting workflow generation...

=== WORKFLOW GENERATION STARTED ===
ProjectId: abc123xyz
UserId: user123
Idea: A project management tool...
Steps: all

Starting workflow execution...

[OpenAI] Starting structured prompt: research_output
[OpenAI] SUCCESS: research_output completed
PROGRESS: step_completed - research completed

[Firestore] Persisting research output for project abc123xyz
[Firestore] Upserting projectReports for project abc123xyz

[OpenAI] Starting structured prompt: product_plan
[OpenAI] SUCCESS: product_plan completed
PROGRESS: step_completed - product completed

[Firestore] Persisting product plan for project abc123xyz
[Firestore] Upserting projectReports for project abc123xyz

[OpenAI] Starting structured prompt: validation_output
[OpenAI] SUCCESS: validation_output completed
PROGRESS: step_completed - validation completed

[Firestore] Persisting validation for project abc123xyz
[Firestore] Upserting projectReports for project abc123xyz

[OpenAI] Starting structured prompt: architecture_output
[OpenAI] SUCCESS: architecture_output completed
PROGRESS: step_completed - architecture completed

[Firestore] Persisting architecture for project abc123xyz
[Firestore] Upserting projectReports for project abc123xyz

[OpenAI] Starting structured prompt: code_plan
[OpenAI] SUCCESS: code_plan completed
PROGRESS: step_completed - code completed

[Firestore] Persisting code plan for project abc123xyz
[Firestore] Upserting projectReports for project abc123xyz

[SaveNode] Finalizing workflow for project abc123xyz
[Firestore] Setting project status: abc123xyz -> completed

=== WORKFLOW GENERATION COMPLETED ===
Execution time: 125.43s
Status: completed
Research generated: true
Product plan generated: true
Validation generated: true
Architecture generated: true
Code plan generated: true
Token usage: 12543

=== WORKFLOW GENERATION COMPLETED ===
Navigating to project: abc123xyz

[ProjectPage] Loading project data for: abc123xyz
[ProjectPage] Project loaded: { status: 'completed', score: 78 }
[ProjectPage] Report loaded with data: { 
  hasResearch: true, 
  hasPrd: true, 
  hasValidation: true, 
  hasArchitecture: true, 
  hasCodePlan: true 
}
```

### Expected Result
- Progress bar shows: Research → PRD → Validation → Architecture → Code Plan
- Automatically navigates to project page
- Project page displays:
  - ✅ Startup Score (e.g., 78/100)
  - ✅ Project Details
  - ✅ Research section with competitors, trends, opportunities
  - ✅ Validation section with scores
  - ✅ PRD section with features
  - ✅ Architecture section with tech stack
  - ✅ Database section
  - ✅ Roadmap section
  - ✅ Code Plan section

### Verify Data in Firestore

**Check projects collection:**
```javascript
projects/abc123xyz:
{
  userId: "user123",
  title: "TaskMaster Pro",
  idea: "A project management tool...",
  industry: "saas",
  targetAudience: "Remote teams...",
  status: "completed",
  startupScore: 78,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Check projectReports collection:**
```javascript
projectReports/doc123:
{
  projectId: "abc123xyz",
  userId: "user123",
  research: { competitors: [...], marketTrends: [...], ... },
  prd: { problemStatement: "...", userPersonas: [...], ... },
  validation: { marketNeedScore: 85, ... },
  architecture: { frontend: [...], backend: [...], ... },
  codePlan: { components: [...], ... },
  roadmap: [...],
  database: [...],
  apiDesign: [...],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Check workflowRuns collection:**
```javascript
workflowRuns/execution-uuid:
{
  projectId: "abc123xyz",
  metadata: { status: "completed", executionId: "...", ... },
  research: { ... },
  productPlan: { ... },
  validation: { ... },
  architecture: { ... },
  codePlan: { ... }
}
```

---

## Test 2: Error Handling

### Test 2a: Invalid OpenAI Key
1. Set `OPENAI_API_KEY=invalid`
2. Try to create project
3. **Expected**: Clear error message in console and UI

### Test 2b: Missing Project ID
1. Navigate to `/dashboard/projects/nonexistent`
2. **Expected**: "Project not found" error message

### Test 2c: Unauthorized Access
1. Try to access another user's project
2. **Expected**: "Unauthorized" error, redirect to dashboard

---

## Test 3: Data Persistence

1. Create and generate a project (Test 1)
2. **Refresh the page** (F5)
3. **Expected**: All data still displays correctly
4. Close browser completely
5. Open again and navigate to project
6. **Expected**: All data still displays correctly

---

## Test 4: Multiple Projects

1. Create Project A: "E-commerce Platform"
2. Create Project B: "AI Chatbot"
3. Go to dashboard
4. **Expected**: Both projects listed with correct scores
5. Click on Project A
6. **Expected**: Shows Project A's data
7. Click on Project B
8. **Expected**: Shows Project B's data (not Project A's data)

---

## Test 5: Navigation

1. Create project
2. While generation is running, **do NOT navigate away**
3. Wait for completion
4. **Expected**: Automatic navigation to project page
5. Click "Dashboard" in navbar
6. **Expected**: Project shows status "completed"
7. Click on project card
8. **Expected**: Project page loads with all data

---

## Test 6: Individual Workspace Tabs

After generating a project, test each tab:

1. **Research Tab** (`/dashboard/projects/[id]/research`)
   - Shows competitors with strengths/weaknesses
   - Shows market trends
   - Shows opportunities

2. **PRD Tab** (`/dashboard/projects/[id]/prd`)
   - Shows user personas
   - Shows core features
   - Shows user stories

3. **Architecture Tab** (`/dashboard/projects/[id]/architecture`)
   - Shows tech stack
   - Shows folder structure
   - Shows API design

4. **Validation Tab** (`/dashboard/projects/[id]/validation`)
   - Shows all scores
   - Shows recommendations
   - Shows startup score breakdown

5. **Roadmap Tab** (`/dashboard/projects/[id]/roadmap`)
   - Shows development phases
   - Shows timeline
   - Shows deliverables

6. **Database Tab** (`/dashboard/projects/[id]/database`)
   - Shows collections
   - Shows fields
   - Shows indexes

7. **Code Plan Tab** (`/dashboard/projects/[id]/code-plan`)
   - Shows components
   - Shows sprint plan
   - Shows timeline

---

## Debugging Checklist

### If generation fails:

1. **Check console logs** - Look for:
   - `ERROR:` messages
   - `FAILED:` messages
   - OpenAI error messages
   - Firestore error messages

2. **Check OpenAI API Key**
   ```bash
   echo $OPENAI_API_KEY
   # Should start with sk-
   ```

3. **Check Firebase Admin Setup**
   - Service account JSON is valid
   - Private key format is correct (with \n)
   - Project ID matches

4. **Check Firestore Rules**
   - Must allow admin SDK access
   - Must allow authenticated users to read their own data

5. **Check Network Tab**
   - POST to `/api/workflow/generate` should return 200
   - Stream should show progress events
   - Final result should have `success: true`

### If data doesn't appear:

1. **Check Firestore Console**
   - Does the document exist?
   - Are the fields populated with objects (not strings)?
   - Is the userId correct?

2. **Check Browser Console**
   - Any JavaScript errors?
   - Any failed API calls?
   - Check the `[ProjectPage]` logs

3. **Force Refresh**
   - Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
   - Clear browser cache

4. **Check User Authentication**
   - Is user logged in?
   - Does userId match in Firestore?

---

## Performance Benchmarks

**Expected Timing:**
- Research: 15-30 seconds
- Product: 20-40 seconds
- Validation: 10-20 seconds
- Architecture: 20-40 seconds
- Code Plan: 20-40 seconds
- **Total: 85-170 seconds** (1.5-3 minutes)

**If generation is slower:**
- Check OpenAI API rate limits
- Check model (should be gpt-4o-mini for speed)
- Check network latency

**Expected Token Usage:**
- Per workflow: 8,000-15,000 tokens
- Cost per generation: $0.01-0.03

---

## Common Issues & Solutions

### Issue: "Failed to load project"
**Solution:**
- Check browser console for actual error
- Verify project ID is correct
- Check user has permission
- Check Firestore rules

### Issue: Progress stuck at X%
**Solution:**
- Wait longer (OpenAI can be slow)
- Check console for which agent is running
- Check OpenAI API key is valid
- Check for rate limit errors

### Issue: Data not appearing after refresh
**Solution:**
- Check Firestore Console - is data actually there?
- Check browser console for errors
- Try hard refresh (Cmd+Shift+R)
- Check user is still authenticated

### Issue: "OpenAI API key not set"
**Solution:**
- Restart dev server after setting .env
- Verify .env.local file exists (not .env)
- Check no typo in variable name

### Issue: Startup score shows 0
**Solution:**
- Check validation agent completed
- Check `overallStartupScore` field exists
- Check saveNode updated project document

---

## Success Criteria

After all tests pass:

✅ User can create project with details  
✅ Generation executes all 5 agents  
✅ Progress bar updates correctly  
✅ All data saved to Firestore  
✅ Project page displays all sections  
✅ Refresh preserves all data  
✅ Individual tabs all work  
✅ Multiple projects work independently  
✅ Errors are caught and displayed  
✅ Console logs provide debugging info  
✅ Startup score calculated correctly  

**All tests passing = Production ready** ✅
