# Complete Testing Checklist - Fresh Start 🎉

## Status: Ready for Testing
- ✅ Firestore cleaned (32 documents deleted)
- ✅ Dev server running on http://localhost:3000
- ✅ Firebase credentials verified
- ✅ All 9 pages fixed for Next.js 16
- ✅ Generation pipeline fully debugged

---

## Quick Start (5 Minutes)

### Step 1: Go to Dashboard
1. Open http://localhost:3000/dashboard in your browser
2. You should see the dashboard (may show empty projects list if on fresh install)
3. Look for "Create New Project" button or similar

### Step 2: Create a Test Project
1. Click the button to create a new project
2. Fill in the form:
   - **Title:** "Test Billing Software"
   - **Description:** "developing a professional billing software with integrated ai features"
   - **Category:** Select appropriate category
3. Click "Create" or "Generate Blueprint"

### Step 3: Monitor Workflow (Backend)
Watch the terminal running dev server. You should see logs:

```
=== WORKFLOW GENERATION STARTED ===
ProjectId: [VALID_ID - NOT undefined]
UserId: [USER_ID]
Idea: developing a professional billing software...

[Firestore] Setting project status: [ID] -> generating
[OpenAI] Calling Research Agent
[Firestore] Research output saved
[OpenAI] Calling Product Manager
[Firestore] Product output saved
[OpenAI] Calling Validation Agent
[Firestore] Validation output saved
[OpenAI] Calling Architecture Agent
[Firestore] Architecture output saved
[OpenAI] Calling Code Planning Agent
[Firestore] Code Planning output saved

=== WORKFLOW GENERATION COMPLETED ===
Execution time: X.XXs
Project status updated to: completed
```

**KEY INDICATORS OF SUCCESS:**
- ✅ All 5 agents executed sequentially
- ✅ ProjectId is a valid string (NOT "undefined")
- ✅ Each agent output was saved to Firestore
- ✅ Total execution time: 30-120 seconds depending on OpenAI response time
- ✅ No error messages (except harmless deprecation warnings)

### Step 4: Check Frontend URL
1. After workflow completes, you should be redirected to project details
2. Check the URL in browser:
   - ✅ **CORRECT:** `/dashboard/projects/ja9PMy2EiNYcmduFf3aV/overview` (valid projectId)
   - ❌ **WRONG:** `/dashboard/projects/undefined/overview` (indicates params bug)

### Step 5: Verify Data Display
Check each tab on the project page:

| Tab | Expected Content | Status |
|-----|-----------------|--------|
| **Overview** | Project summary, startup score | ✅/❌ |
| **Research** | Market research findings | ✅/❌ |
| **PRD** | Product requirements document | ✅/❌ |
| **Validation** | Validation results | ✅/❌ |
| **Architecture** | System architecture diagram | ✅/❌ |
| **Database** | Database schema | ✅/❌ |
| **Roadmap** | Development roadmap | ✅/❌ |
| **Code Plan** | Code planning & structure | ✅/❌ |
| **Chat** | Conversation with AI | ✅/❌ |

### Step 6: Test Data Persistence
1. Refresh the page (Cmd+R or F5)
2. All data should still be visible
3. No "Failed to load project" errors
4. No 404 pages

### Step 7: Test Multiple Tabs
1. Click between different tabs
2. Data should load quickly
3. No console errors
4. No "undefined" in logs

---

## Detailed Test Cases

### Test Case 1: Fresh Project Creation
**Objective:** Verify workflow generates and persists all data

**Steps:**
1. Create new project with title "Test Project 1"
2. Wait for workflow to complete
3. Note the project ID from URL

**Expected Results:**
- ✅ URL contains valid projectId (not "undefined")
- ✅ All 5 agents executed in backend logs
- ✅ No persistence errors in logs
- ✅ Data appears on all tabs
- ✅ Startup score displayed (0-100)

**If FAILS:**
- Check browser console (F12) for errors
- Check terminal for backend errors
- Verify service account is valid: `node verify-firebase-admin.js`
- Restart dev server: `npm run dev`

---

### Test Case 2: Data Persistence
**Objective:** Verify data persists across page refreshes

**Steps:**
1. Create a project (from Test Case 1)
2. Navigate to the project details
3. Note the content of each tab
4. Refresh page (Cmd+R or F5)
5. Check each tab again

**Expected Results:**
- ✅ All data visible after refresh
- ✅ No console errors
- ✅ No "Failed to load" messages
- ✅ Startup score still visible

**If FAILS:**
- Check Firestore (https://console.firebase.google.com)
- Verify documents exist in `projects` collection
- Check browser DevTools Network tab for failed API calls
- Check if service account has read/write permissions

---

### Test Case 3: Next.js 16 Params Fix
**Objective:** Verify all dynamic routes handle params correctly

**Steps:**
1. Create a project (get valid projectId)
2. Manually navigate to each URL:
   - `/dashboard/projects/[ID]/overview`
   - `/dashboard/projects/[ID]/research`
   - `/dashboard/projects/[ID]/prd`
   - `/dashboard/projects/[ID]/validation`
   - `/dashboard/projects/[ID]/architecture`
   - `/dashboard/projects/[ID]/database`
   - `/dashboard/projects/[ID]/roadmap`
   - `/dashboard/projects/[ID]/code-plan`
   - `/dashboard/projects/[ID]/chat`
3. Check terminal for URL logs

**Expected Results:**
- ✅ All URLs show valid projectId (NOT "undefined")
- ✅ Terminal shows: `GET /dashboard/projects/[VALID_ID]/[tab]`
- ✅ No 404 errors
- ✅ Page content loads

**If FAILS (shows "undefined" in URL):**
- Issue: Next.js 16 params Promise not being unwrapped
- Check: All pages in `app/dashboard/projects/[projectId]/*/page.tsx`
- Should use: `const { projectId } = React.use(params);`

---

### Test Case 4: Chat Functionality
**Objective:** Verify AI chat works on project

**Steps:**
1. Create a project
2. Go to Chat tab
3. Send a message
4. Wait for response

**Expected Results:**
- ✅ Message appears in chat
- ✅ AI responds with relevant content
- ✅ No errors in console
- ✅ Message persists after refresh

**If FAILS:**
- Check browser console for errors
- Check if chat route exists: `app/api/chat/route.ts`
- Verify OpenAI API key is valid in `.env`

---

### Test Case 5: Multiple Projects
**Objective:** Verify ability to create multiple projects

**Steps:**
1. Create Project A
2. Return to dashboard
3. Create Project B
4. Navigate between Project A and Project B

**Expected Results:**
- ✅ Both projects visible in dashboard
- ✅ Each project has different data
- ✅ URLs show correct projectId for each
- ✅ No data mixing between projects

**If FAILS:**
- Check Firestore for duplicate/corrupted documents
- Verify each project has unique ID
- Check browser cache: Hard refresh (Cmd+Shift+R)

---

## Troubleshooting Guide

### Issue: "Failed to load project"
**Possible Causes:**
1. ProjectId is `undefined` (Next.js 16 params issue)
2. No data in Firestore for this project
3. Service account doesn't have read access

**Solutions:**
1. Check URL: Should have valid projectId, not "undefined"
2. Check Firestore: Navigate to `projects` collection, find document
3. Verify credentials: `node verify-firebase-admin.js`
4. Restart server: Kill dev server and run `npm run dev`

---

### Issue: Workflow doesn't execute
**Possible Causes:**
1. Service account JSON not valid
2. OpenAI API key expired or invalid
3. Firestore permissions issue

**Solutions:**
1. Verify: `node verify-firebase-admin.js`
2. Check `.env` for valid `OPENAI_API_KEY`
3. Check terminal for error messages
4. Restart server

---

### Issue: URL shows "undefined" projectId
**Causes:**
- Next.js 16 breaking change: params is a Promise
- Page not using `React.use(params)` to unwrap

**Solution:**
- Fix is already applied to all 9 pages
- Clear `.next` cache: `rm -rf .next && npm run dev`
- Hard refresh browser: Cmd+Shift+R

---

### Issue: Firestore errors
**Check:**
1. Service account JSON in `.env` is valid
2. Firestore database exists and is accessible
3. Project ID matches: `client-mvp-d8d1a`
4. Service account has read/write permissions

**Verify:**
```bash
node verify-firebase-admin.js
```

---

## Performance Expectations

| Operation | Expected Time | Notes |
|-----------|----------------|-------|
| Create project form load | < 1s | Client-side form |
| Workflow execution | 30-120s | Depends on OpenAI response time |
| Data display after workflow | 1-3s | Fresh Firestore fetch |
| Page refresh | 1-2s | Load data from Firestore |
| Tab navigation | 0.5-1s | Quick data retrieval |

---

## Success Criteria Checklist

- [ ] Dev server running without errors
- [ ] Firebase credentials verified
- [ ] Can create new project
- [ ] Project has valid ID (not "undefined")
- [ ] Workflow executes (see all 5 agents in logs)
- [ ] All data persists to Firestore
- [ ] Data displays on all 9 tabs
- [ ] Data persists after page refresh
- [ ] URLs show valid projectId
- [ ] No "Failed to load" errors
- [ ] Chat functionality works
- [ ] Can create multiple projects
- [ ] Can switch between projects

---

## Next Steps After Testing

### If ALL Tests Pass ✅
- System is fully functional
- Ready for production testing
- Proceed with user testing

### If Tests FAIL ❌
1. Check terminal logs for specific error
2. Follow Troubleshooting Guide above
3. Verify Firebase Admin credentials
4. Clear cache: `rm -rf .next`
5. Restart dev server
6. Try again

---

## Emergency Cleanup
If you need to start completely over:

```bash
# Delete all data
node delete-all-projects.js --confirm

# Clear Next.js cache
rm -rf .next

# Restart dev server
npm run dev
```

---

## Support
Check these files for detailed information:
- `GENERATION-PIPELINE-FIXES.md` - Technical fixes applied
- `NEXT16-PARAMS-FIX.md` - Next.js 16 param handling
- `FIREBASE-ADMIN-SETUP.md` - Firebase setup details
- `TESTING-GUIDE.md` - Additional testing info
