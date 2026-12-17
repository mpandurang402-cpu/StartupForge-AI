# 🗑️ Clean Firestore & Start Fresh

## Overview

This guide will help you delete all existing projects from Firestore and start fresh for testing.

---

## ⚠️ WARNING

This action will:
- Delete ALL projects
- Delete ALL project reports
- Delete ALL workflow data
- Delete ALL project chats
- Delete ALL project memory

**This is permanent and cannot be undone!** Make sure you want to do this.

---

## How to Use

### Option 1: Run the Cleanup Script (Recommended)

```bash
# Display what will be deleted (no confirmation needed yet)
node delete-all-projects.js

# Actually delete (requires --confirm flag)
node delete-all-projects.js --confirm
```

### Option 2: Manual Deletion via Firebase Console

1. Go to: https://console.firebase.google.com/project/client-mvp-d8d1a/firestore
2. For each collection, click the three dots and select "Delete collection":
   - `projects`
   - `projectReports`
   - `projectChats`
   - `projectWorkflowArtifacts`
   - `projectMemory`
   - `workflowRuns`
   - `workflowLogs`

---

## After Cleanup

### 1. Restart Dev Server
```bash
npm run dev
```

### 2. Sign In
Go to http://localhost:3000 and sign in with your credentials

### 3. Create First Test Project
Click "New Project" and fill in:
- **Name**: "AI Billing Software MVP"
- **Idea**: "A professional billing and invoicing platform with AI-powered expense categorization and financial analytics"
- **Industry**: "SaaS"
- **Target Audience**: "Small businesses and freelancers"

### 4. Click "Generate Blueprint"

Watch the progress bar:
- Research (15-30s)
- PRD (20-40s)
- Validation (10-20s)
- Architecture (20-40s)
- Code Plan (20-40s)

**Total time: ~2-3 minutes**

### 5. Verify Everything Works

Check these should ALL pass:

**Console Logs:**
```
✅ Project created: [REAL_ID] (NOT "undefined")
✅ [Firebase Admin] Using service account JSON
✅ [OpenAI] Starting structured prompt: research_output
✅ [Firestore] Persisting research output
✅ =++ WORKFLOW GENERATION COMPLETED ===
✅ Navigating to project: [REAL_ID]
✅ [ProjectPage] Loading project data for: [REAL_ID]
```

**URL Should Be:**
```
✅ localhost:3000/dashboard/projects/abc123xyz/research
❌ localhost:3000/dashboard/projects/undefined/research
```

**UI Should Show:**
```
✅ Startup Score (e.g., 78/100)
✅ Project Details section
✅ Research section with competitors
✅ Validation section with scores
✅ PRD section with features
✅ Architecture section
✅ Roadmap section
✅ Code Plan section
```

**All Tabs Should Work:**
- ✅ Overview
- ✅ Research
- ✅ Validation
- ✅ PRD
- ✅ Architecture
- ✅ Roadmap
- ✅ Database
- ✅ Code Plan
- ✅ AI Co-Founder Chat

---

## Troubleshooting

### Script Says "FIREBASE_SERVICE_ACCOUNT_JSON not found"

**Solution:**
1. Check `.env` file exists: `ls -la .env`
2. Verify service account is in `.env`:
   ```bash
   grep "FIREBASE_SERVICE_ACCOUNT_JSON" .env
   ```
3. If missing, add it:
   - Go to: https://console.firebase.google.com/project/client-mvp-d8d1a/settings/serviceaccounts/adminsdk
   - Download service account key
   - Add to `.env`: `FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'`

### Script Fails with "Failed to parse service account JSON"

**Solution:**
1. Check JSON is valid:
   ```bash
   node -e "console.log(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))"
   ```
2. If error, re-download service account from Firebase Console
3. Make sure it's on ONE line in `.env` (no line breaks)

### Collections Still Exist After Running Script

**Solution:**
1. The collections may be empty but still showing in console
2. Go to Firebase Console and manually delete them
3. Or run the script again with `--confirm`

---

## What Gets Deleted

### Collections Deleted:
- ✅ `projects` - All project documents
- ✅ `projectReports` - All AI-generated reports
- ✅ `projectChats` - All chat messages
- ✅ `projectWorkflowArtifacts` - All workflow data
- ✅ `projectMemory` - All project memory
- ✅ `workflowRuns` - All workflow executions
- ✅ `workflowLogs` - All workflow logs

### What NOT Deleted:
- Users collection (authentication stays intact)
- Cloud Storage files (if any)
- Firestore Rules
- Indexes

---

## Next Steps After Cleanup

### Quick Test Flow:

1. **Create Project** (1 second)
   ```
   New Project button → Fill form → Click Generate
   ```

2. **AI Generation** (2-3 minutes)
   ```
   Watch progress bar with 5 stages
   ```

3. **Automatic Navigation** (1 second)
   ```
   Browser automatically goes to /projects/[ID]/overview
   ```

4. **View Results** (instant)
   ```
   See all generated content in tabs
   ```

5. **Verify Persistence** (instant)
   ```
   Refresh page → Data still there ✅
   ```

---

## Success Indicators

✅ Script runs without errors  
✅ Shows "Cleanup complete!"  
✅ Shows total documents deleted > 0  
✅ Create new project works  
✅ No "undefined" in URLs  
✅ All data displays correctly  
✅ Can switch between tabs  
✅ Refresh preserves data  

---

## Command Reference

```bash
# Check what will be deleted (no action)
node delete-all-projects.js

# Actually delete everything
node delete-all-projects.js --confirm

# Verify firebase-admin is installed
npm list firebase-admin

# Verify service account in .env
grep "FIREBASE_SERVICE_ACCOUNT_JSON" .env | head -c 100

# Start fresh dev server
npm run dev
```

---

## Final Checklist

Before testing, make sure:

- [ ] Service account JSON is in `.env`
- [ ] Firestore is clean (script run successfully)
- [ ] Dev server restarted: `npm run dev`
- [ ] Logged in and on dashboard
- [ ] Ready to create new project

**All set! Create a new project and watch it work perfectly!** 🚀
