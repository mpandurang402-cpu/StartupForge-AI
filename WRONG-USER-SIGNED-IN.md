# Issue: Wrong User Signed In

## Problem Identified ✅

The "Missing or insufficient permissions" error is happening because **you're signed in with the wrong account**!

### Project Owner:
```
Email: atharva@test.com
UID: braQe0ccTIXjiI1wL0yQiiQcF8k1
```

### You're Probably Signed In As:
```
Email: atharvawork29@gmail.com  
UID: (different UID)
```

### Why This Fails:
The Firestore security rules check:
```javascript
allow read: if resource.data.userId == request.auth.uid
```

Your current UID ≠ Project owner UID → **Permission Denied** ❌

---

## Solution: Sign In with Correct Account

### Option 1: Sign Out and Sign In Again

1. **Go to your app**: http://localhost:3000

2. **Click your profile icon** (top right) → **Sign Out**

3. **Sign in** with: **`atharva@test.com`**
   - Use the password for this test account

4. **Navigate to project**: http://localhost:3000/dashboard/projects/QoaDDkAB9U18tdd6FruA

5. **Should work now!** ✅

---

### Option 2: Check Current User

Open this file in your browser:
```
file:///Users/atharvajoshi/Desktop/client-project/MVP-BUILDER/check-current-user.html
```

It will show:
- Your current email and UID
- The expected owner email and UID
- Whether they match

---

### Option 3: Update Project Ownership

If you want to access the project with your current account (`atharvawork29@gmail.com`), you need to update the project's `userId` field.

**Run this script:**

```javascript
// update-project-owner.js
require('dotenv').config();
const admin = require('firebase-admin');

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'client-mvp-d8d1a'
});

const db = admin.firestore();

async function updateProjectOwner() {
  const projectId = 'QoaDDkAB9U18tdd6FruA';
  const newUserId = 'YOUR_NEW_USER_UID_HERE'; // Get this from Firebase Console → Authentication
  
  // Update project
  await db.collection('projects').doc(projectId).update({
    userId: newUserId
  });
  
  // Update project report
  const reportsQuery = db.collection('projectReports').where('projectId', '==', projectId);
  const reportsSnapshot = await reportsQuery.get();
  
  for (const doc of reportsSnapshot.docs) {
    await doc.ref.update({ userId: newUserId });
  }
  
  console.log('✅ Project ownership updated to:', newUserId);
  process.exit(0);
}

updateProjectOwner();
```

---

## Quick Check: Which User Am I?

### Method 1: Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Type:
```javascript
firebase.auth().currentUser
```
4. Check the `uid` and `email` properties

### Method 2: Check localStorage
1. Open DevTools (F12)
2. Go to Application tab → Local Storage → http://localhost:3000
3. Look for Firebase auth keys
4. Find the user data

### Method 3: Firebase Console
1. Go to: https://console.firebase.google.com/project/client-mvp-d8d1a/authentication/users
2. See all users and their UIDs
3. Match with your current account

---

## Why Did This Happen?

You probably:
1. Created the project with `atharva@test.com` ✅
2. Then signed out
3. Signed in with `atharvawork29@gmail.com` (different account)
4. Tried to access the same project → **Permission Denied** ❌

Each user can only access their own projects (security rules working correctly!)

---

## How to Prevent This

### Option A: Always Use Same Account
Use `atharva@test.com` for all development

### Option B: Update Rules (Not Recommended)
Change rules to allow multiple users to access projects:
```javascript
// WARNING: This allows ANYONE authenticated to read ANY project!
match /projects/{projectId} {
  allow read: if isAuthenticated(); // Removed userId check
}
```

**Don't do this unless you really need multi-user access!**

### Option C: Implement Team Access
Add a `teamMembers` array to projects:
```javascript
match /projects/{projectId} {
  allow read: if isAuthenticated() && (
    resource.data.userId == request.auth.uid ||
    request.auth.uid in resource.data.teamMembers
  );
}
```

---

## Action Items

1. **Check which user you're signed in as**
   - Open: http://localhost:3000
   - Look at profile icon or sign-out button
   - Or check console: `firebase.auth().currentUser.email`

2. **Sign out if wrong user**

3. **Sign in with**: `atharva@test.com`

4. **Try accessing project again**

5. **Should work!** ✅

---

## Verify Fix

After signing in with correct account:

1. ✅ Go to: http://localhost:3000/dashboard/projects/QoaDDkAB9U18tdd6FruA
2. ✅ Should see project data (no permission errors)
3. ✅ Console should show: "Project loaded successfully"
4. ✅ All sections visible (Research, PRD, Architecture, etc.)

---

## Still Getting Errors?

### Check 429 Error (Too Many Requests)
You've been refreshing too much! Wait 5-10 minutes before trying again.

Or clear browser data:
1. DevTools (F12) → Application → Clear Storage
2. Click "Clear site data"
3. Close and reopen browser
4. Sign in again

---

**TL;DR**: Sign in with `atharva@test.com` instead of `atharvawork29@gmail.com` 🔑
