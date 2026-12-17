# QUICK FIX: Firestore Connection Error

## The Error You're Seeing
```
https://firestore.googleapis.com/.../TYPE=terminate
```

## Why This Happens
Your Firestore security rules haven't been deployed to Firebase yet.

## FASTEST FIX (2 minutes):

### 1. Open Firebase Console
Go to: **https://console.firebase.google.com/project/client-mvp-d8d1a/firestore/rules**

### 2. Click "Rules" Tab
You'll see the current rules (probably restrictive or expired test mode rules)

### 3. Replace with These Rules
Delete everything and paste this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    match /users/{userId} {
      allow read: if isOwner(userId);
      allow write: if isOwner(userId);
    }
    match /projects/{projectId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /projectReports/{reportId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /projectChats/{chatId} {
      allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### 4. Click "Publish"
Wait for the green success message.

### 5. Test Your App
1. Refresh your browser (Cmd+Shift+R)
2. Sign in again
3. Error should be gone! ✅

---

## Still Having Issues?

### Clear Browser Data:
1. Open DevTools (F12)
2. Application tab → Clear Storage
3. Click "Clear site data"
4. Refresh page

### Check Firebase Console:
- Verify rules were published (check timestamp)
- Go to Firestore → Data tab
- You should see "users" collection being created on first sign-in

### Check Browser Console:
After deploying rules, you should see:
```
User authenticated successfully: your-email@example.com
```

Instead of permission denied errors.

---

## Alternative: Use Firebase CLI

If you prefer command line:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Deploy rules
firebase deploy --only firestore:rules
```

---

That's it! The fix should take 2 minutes via Firebase Console. 🚀
