# Firestore Rules Deployment Guide

## Problem
You're getting a Firestore connection error:
```
https://firestore.googleapis.com/.../TYPE=terminate
```

This happens because **Firestore security rules haven't been deployed** to your Firebase project.

## Quick Fix (5 minutes) - Via Firebase Console

### Step 1: Go to Firebase Console
1. Open: https://console.firebase.google.com/project/client-mvp-d8d1a/firestore
2. Click on the **"Rules"** tab

### Step 2: Check Current Rules
Your Firebase console probably shows either:
- Default restrictive rules (deny all)
- OR test mode rules (allow all - which expired)

### Step 3: Deploy the Correct Rules
Copy the entire content below and paste it into the Firebase Console Rules editor:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user owns the document
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection - users can only read/write their own profile
    match /users/{userId} {
      allow read: if isOwner(userId);
      allow write: if isOwner(userId);
    }
    
    // Projects collection - users can only access their own projects
    match /projects/{projectId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    
    // Project reports collection - users can only access their own project reports
    match /projectReports/{reportId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    
    // Project chats collection - users can only access their own project chats
    match /projectChats/{chatId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    
    // Deny all other access by default
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Step 4: Publish Rules
1. Click the **"Publish"** button
2. Wait for confirmation message
3. Your Firestore rules are now active!

### Step 5: Test
1. Go back to your app
2. Refresh the page (or restart dev server)
3. Try signing in again
4. The error should be gone!

---

## Alternative: Deploy via Firebase CLI

If you prefer command-line deployment:

### Step 1: Install Firebase CLI
```bash
npm install -g firebase-tools
```

### Step 2: Login to Firebase
```bash
firebase login
```

### Step 3: Initialize Firebase (if not already done)
```bash
firebase init firestore
```
- Select your project: `client-mvp-d8d1a`
- Use existing `firestore.rules` file
- Skip indexes for now

### Step 4: Create firebase.json
The init command should create this, but if not, create it manually:

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

### Step 5: Deploy Rules
```bash
firebase deploy --only firestore:rules
```

---

## Verify Rules Are Working

### Method 1: Firebase Console
1. Go to: https://console.firebase.google.com/project/client-mvp-d8d1a/firestore/rules
2. Check that your rules show the correct timestamp (just published)

### Method 2: Test in App
1. Clear browser cache/cookies
2. Go to sign-in page
3. Sign in with your account
4. Open browser DevTools → Console
5. Should see NO Firestore errors
6. Should redirect to dashboard successfully

---

## Common Issues After Deployment

### Issue 1: "Permission Denied" Errors
**Cause**: User is trying to access data before authentication completes
**Solution**: Already fixed in the login flow - auth state updates before navigation

### Issue 2: Still Getting Connection Errors
**Solutions**:
- Clear browser cache completely
- Hard refresh (Cmd+Shift+R on Mac)
- Restart your dev server
- Check Firebase Console for rule deployment status

### Issue 3: Can't Read User Document
**Cause**: User document doesn't exist in Firestore
**Solution**: The app automatically creates user documents on first sign-in (already implemented)

---

## Security Notes

✅ **Current Rules Are Secure**:
- Users can only access their own data
- All reads/writes require authentication
- Each user is isolated from other users' data

⚠️ **Never Use Test Mode in Production**:
```javascript
// DON'T DO THIS IN PRODUCTION
allow read, write: if true;
```

---

## Next Steps

1. **Deploy the rules** using Quick Fix method above
2. **Test sign-in flow** - should work without errors
3. **Monitor Firestore usage** in Firebase Console
4. **Set up Firestore indexes** if you see index-related warnings (we have `firestore.indexes.json` ready)

---

## Need Help?

If you still see errors after deploying rules:
1. Check Firebase Console → Firestore → Data
2. Verify "users" collection exists
3. Check browser console for specific error messages
4. Verify your Firebase project ID matches: `client-mvp-d8d1a`
