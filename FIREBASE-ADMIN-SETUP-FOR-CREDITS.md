# Firebase Admin SDK Setup for Credit Management

## Overview

The admin script for adding credits requires Firebase Admin SDK credentials. This guide will walk you through getting the required `firebase-admin-key.json` file.

---

## Step 1: Install Firebase Admin SDK

```bash
npm install firebase-admin
```

---

## Step 2: Generate Service Account Key

### Option A: Firebase Console (Recommended)

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com
   - Select your project: `client-mvp-d8d1a`

2. **Navigate to Project Settings**
   - Click the gear icon ⚙️ (top left, next to "Project Overview")
   - Select "Project settings"

3. **Go to Service Accounts Tab**
   - Click on the "Service accounts" tab
   - You should see "Firebase Admin SDK" section

4. **Generate New Private Key**
   - Click "Generate new private key" button
   - Click "Generate key" in the confirmation dialog
   - A JSON file will download automatically

5. **Rename and Move the File**
   ```bash
   # Rename the downloaded file
   mv ~/Downloads/client-mvp-d8d1a-firebase-adminsdk-xxxxx-xxxxxxxxxx.json firebase-admin-key.json
   
   # Move to project root
   mv ~/Downloads/firebase-admin-key.json /Users/atharvajoshi/Desktop/client-project/MVP-BUILDER/
   ```

### Option B: Using Firebase CLI

```bash
# Login to Firebase
firebase login

# Get service account key
firebase projects:list
firebase projects:export-service-account client-mvp-d8d1a > firebase-admin-key.json
```

---

## Step 3: Verify File Location

The file should be at:
```
/Users/atharvajoshi/Desktop/client-project/MVP-BUILDER/firebase-admin-key.json
```

**File structure should look like:**
```json
{
  "type": "service_account",
  "project_id": "client-mvp-d8d1a",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@client-mvp-d8d1a.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "..."
}
```

---

## Step 4: Secure the File

### Add to .gitignore

The file should already be in `.gitignore`, but verify:

```bash
# Check if it's ignored
grep "firebase-admin-key.json" .gitignore

# If not, add it
echo "firebase-admin-key.json" >> .gitignore
```

### Set Proper Permissions

```bash
chmod 600 firebase-admin-key.json
```

---

## Step 5: Test the Setup

### Test with Admin Script

```bash
# Replace with your actual user ID from Firebase Authentication
node scripts/add-credits-to-user.js YOUR_USER_ID 10 "Test credits"
```

**Expected Output:**
```
=== Adding Credits ===
User ID: YOUR_USER_ID
Amount: 10
Reason: Test credits

Current balance: 50
Adding: 10
New balance: 60

✅ Successfully added 10 credits to user YOUR_USER_ID
New balance: 60
```

---

## Troubleshooting

### Error: Cannot find module 'firebase-admin'
**Solution:**
```bash
npm install firebase-admin
```

### Error: ENOENT: no such file or directory 'firebase-admin-key.json'
**Solution:**
- Verify file is in project root
- Check filename is exactly `firebase-admin-key.json`
- Verify path in script matches file location

### Error: Credential implementation provided to initializeApp() via the "credential" property failed
**Solution:**
- File is corrupted or invalid
- Re-download from Firebase Console
- Ensure entire JSON content is intact

### Error: User not found
**Solution:**
- Verify user ID is correct
- Check Firebase Console → Authentication → Users
- Copy exact UID from there

### Error: Permission denied
**Solution:**
- Verify service account has proper permissions
- In Firebase Console → IAM & Admin → Service Accounts
- Ensure service account has "Firebase Admin SDK Administrator Service Agent" role

---

## Security Best Practices

### ✅ DO:
- Keep `firebase-admin-key.json` in `.gitignore`
- Store file securely (never commit to git)
- Rotate keys periodically (every 90 days)
- Use environment variables in production
- Limit access to this file (chmod 600)

### ❌ DON'T:
- Commit to version control
- Share publicly
- Store in cloud storage without encryption
- Use in client-side code
- Email or send via unsecured channels

---

## Alternative: Environment Variables (Production)

For production environments, consider using environment variables instead:

### 1. Store in Environment Variables

```bash
# .env.local (do NOT commit)
FIREBASE_ADMIN_PROJECT_ID=client-mvp-d8d1a
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@client-mvp-d8d1a.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 2. Update Admin Script

```javascript
// Instead of requiring file
const serviceAccount = require('../firebase-admin-key.json');

// Use environment variables
const serviceAccount = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};
```

---

## Quick Reference

### File Location
```
/Users/atharvajoshi/Desktop/client-project/MVP-BUILDER/firebase-admin-key.json
```

### Download Location (Firebase Console)
```
Firebase Console → Project Settings → Service Accounts → Generate New Private Key
```

### Test Command
```bash
node scripts/add-credits-to-user.js <userId> <amount> [reason]
```

### Install Command
```bash
npm install firebase-admin
```

---

## Related Documentation

- [CREDIT-SYSTEM.md](./CREDIT-SYSTEM.md) - Full credit system documentation
- [CREDIT-SYSTEM-DEPLOYMENT.md](./CREDIT-SYSTEM-DEPLOYMENT.md) - Deployment guide
- [Firebase Admin SDK Documentation](https://firebase.google.com/docs/admin/setup) - Official docs

---

## Support

If you encounter issues:
1. Verify file exists and is valid JSON
2. Check file permissions (should be readable)
3. Ensure firebase-admin package is installed
4. Verify user ID exists in Firebase Authentication
5. Check Firebase Console for any project-level issues

---

## Summary

✅ **Required for:**
- Running admin scripts
- Adding credits to users
- Bulk operations
- Server-side credit management

✅ **Security:**
- Never commit to git
- Keep in .gitignore
- Restrict file permissions
- Rotate periodically

✅ **Testing:**
- Test with small credit amount first
- Verify in Firebase Console
- Check transaction records
