# 🚀 Quick Action Guide

## In 60 Seconds

1. **Open browser:** http://localhost:3000/dashboard
2. **Click:** Create New Project
3. **Enter:**
   - Title: "Test Billing App"
   - Description: "building professional billing software with AI"
4. **Click:** Create / Generate
5. **Watch terminal:** See workflow execute (30-120 seconds)
6. **Check results:** URL should show valid projectId (not "undefined")

---

## What You Should See

### Terminal Output
```
✅ [Firestore] Setting project status: ja9PMy2EiNYcmduFf3aV -> generating
✅ [OpenAI] Research output saved
✅ [OpenAI] Product output saved
✅ [OpenAI] Validation output saved
✅ [OpenAI] Architecture output saved
✅ [OpenAI] Code Planning output saved
✅ === WORKFLOW GENERATION COMPLETED ===
```

### Browser URL
```
✅ http://localhost:3000/dashboard/projects/ja9PMy2EiNYcmduFf3aV/overview
❌ http://localhost:3000/dashboard/projects/undefined/overview
```

### Data Display
```
✅ Overview tab shows project summary
✅ Research tab shows findings
✅ PRD tab shows requirements
✅ All tabs have content
✅ Refresh page → data persists
```

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| URL shows "undefined" | Hard refresh (Cmd+Shift+R), check console for errors |
| "Failed to load project" | Check service account: `node verify-firebase-admin.js` |
| Workflow doesn't start | Check `.env` has OpenAI key, restart server |
| Empty data display | Wait 30 seconds, refresh page |
| Console errors | Check terminal for backend errors |

---

## Fast Commands

```bash
# Verify Firebase is working
node verify-firebase-admin.js

# Delete all data and start fresh
node delete-all-projects.js --confirm

# Restart dev server
npm run dev

# Clear Next.js cache
rm -rf .next && npm run dev
```

---

## Expected Performance

- Create form → Data generation: **30-120 seconds** ⏱️
- Load data after generation: **1-3 seconds** ⚡
- Tab switching: **< 1 second** ⚡
- Page refresh: **1-2 seconds** ⚡

---

## Success Checklist

- [ ] Project created with valid ID
- [ ] Workflow completed without errors
- [ ] URL shows projectId (not "undefined")
- [ ] All 5 agents executed in logs
- [ ] Data visible on all tabs
- [ ] Data persists after refresh
- [ ] No console errors

✅ If all checked → **System is working!**  
❌ If any failed → Check **COMPLETE-TESTING-CHECKLIST.md**

---

## Files to Check if Issues Arise

1. **Generated logs:**
   - Terminal: See `[Firestore]`, `[OpenAI]` messages
   - Browser console (F12): Check for errors

2. **Configuration:**
   - `verify-firebase-admin.js` → See what's configured
   - `.env` → Check keys are present

3. **Code files (already fixed):**
   - `app/api/workflow/generate/route.ts` → API endpoint
   - `src/lib/workflow/firestore.ts` → Data storage
   - All 9 page files → Param handling

---

## When Ready for Production

- All tests pass? → **READY FOR PRODUCTION** 🎉
- Need more testing? → Check **COMPLETE-TESTING-CHECKLIST.md**
- Want to reset? → `node delete-all-projects.js --confirm`

---

## Support Documents

- **COMPLETE-TESTING-CHECKLIST.md** - Full testing guide (15+ test cases)
- **READY-TO-TEST.md** - Current system state
- **GENERATION-PIPELINE-FIXES.md** - Technical details
- **NEXT16-PARAMS-FIX.md** - URL/params explanation
