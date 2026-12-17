# Firebase Admin SDK Setup Guide

## Problem

You're seeing this error:
```
Unable to detect a Project Id in the current environment
```

This happens because the **Firebase Admin SDK** (backend) needs authentication credentials to write to Firestore, but they're not configured.

---

## Solution (Choose One)

### **Option A: Quick Setup with gcloud CLI (Development)**

This is the fastest way to get started in development.

#### Step 1: Install Google Cloud CLI

**macOS:**
```bash
brew install google-cloud-sdk
```

**Windows:**
Download from: https://cloud.google.com/sdk/docs/install

**Linux:**
```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
```

#### Step 2: Authenticate

```bash
# Login to Google Cloud
gcloud auth login

# Set application default credentials for your Firebase project
gcloud auth application-default login --project client-mvp-d8d1a
```

This will open a browser for authentication. After successful login, you'll see:
```
Credentials saved to: /Users/[your-username]/.config/gcloud/application_default_credentials.json
```

#### Step 3: Restart Dev Server

```bash
# Stop current server (Ctrl+C)
# Start again
npm run dev
```

#### Step 4: Test

Create a new project and the workflow should now work!

---

### **Option B: Service Account (Production & Development)**

This is the recommended approach for production and works everywhere.

#### Step 1: Generate Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **client-mvp-d8d1a**
3. Click the gear icon ⚙️ → **Project Settings**
4. Go to **Service Accounts** tab
5. Click **"Generate New Private Key"**
6. Click **"Generate Key"**
7. Save the downloaded JSON file (e.g., `service-account.json`)

⚠️ **IMPORTANT:** Keep this file secure! It has admin access to your Firebase project.

#### Step 2: Add to Environment Variables

You have two options:

**Option 2A: Single JSON String (Easier)**

Open your `.env` file and add:

```bash
FIREBASE_SERVICE_ACCOUNT_JSON='paste-entire-json-here-as-single-line'
```

Example:
```bash
FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account","project_id":"client-mvp-d8d1a","private_key_id":"abc123","private_key":"-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@client-mvp-d8d1a.iam.gserviceaccount.com",...}'
```

**Option 2B: Individual Fields (More Secure)**

Extract these fields from the service account JSON:

```bash
FIREBASE_PROJECT_ID=client-mvp-d8d1a
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@client-mvp-d8d1a.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
```

⚠️ **Note:** Keep the `\n` in the private key - they're required!

#### Step 3: Update .env File

Your complete `.env` should look like:

```bash
# OpenAI
OPENAI_API_KEY=sk-proj-...

# Firebase Admin (choose one option above)
FIREBASE_SERVICE_ACCOUNT_JSON='...'
# OR
FIREBASE_PROJECT_ID=client-mvp-d8d1a
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="..."

# Firebase Frontend (public - already configured)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=client-mvp-d8d1a
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCUUQFnxzjps3PN4zdRbUmFAra4mbUEIho
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=client-mvp-d8d1a.firebaseapp.com
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=client-mvp-d8d1a.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=960667324819
NEXT_PUBLIC_FIREBASE_APP_ID=1:960667324819:web:401f2fa0a4928322441866
```

#### Step 4: Restart Dev Server

```bash
npm run dev
```

#### Step 5: Test

Create a new project and verify workflow completes!

---

## Verification

After setup, you should see these logs when creating a project:

```
[Firebase Admin] Initializing Firebase Admin SDK...
[Firebase Admin] Using service account JSON
[Firebase Admin] Initialized with project ID: client-mvp-d8d1a

=== WORKFLOW GENERATION STARTED ===
[Firestore] Setting project status: xxx -> generating
[OpenAI] Starting structured prompt: research_output
[Firestore] Persisting research output for project xxx
...
```

**No more "Unable to detect Project Id" error!** ✅

---

## Security Best Practices

### Development

- ✅ Use `.env` file (already in .gitignore)
- ✅ Never commit service account JSON to git
- ✅ Use gcloud CLI for local development (easiest)

### Production (Vercel/Netlify/etc.)

1. Add environment variables in hosting platform dashboard
2. Use `FIREBASE_SERVICE_ACCOUNT_JSON` as a single-line string
3. Or use platform secrets manager

### Example for Vercel:

1. Go to Project Settings → Environment Variables
2. Add: `FIREBASE_SERVICE_ACCOUNT_JSON`
3. Paste entire JSON as value (Vercel handles escaping)

---

## Troubleshooting

### Error: "Permission denied"

**Cause:** Service account doesn't have permissions

**Solution:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project: client-mvp-d8d1a
3. Go to IAM & Admin → IAM
4. Find your service account email
5. Ensure it has role: **Firebase Admin SDK Administrator Service Agent**

### Error: "Invalid private key"

**Cause:** Private key not formatted correctly

**Solution:**
- Ensure `\n` characters are preserved (not actual newlines)
- Wrap entire key in double quotes
- Example: `"-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"`

### Error: Still can't authenticate

**Cause:** Cached credentials

**Solution:**
```bash
# Clear gcloud cache
gcloud auth application-default revoke

# Re-authenticate
gcloud auth application-default login --project client-mvp-d8d1a

# Restart server
npm run dev
```

---

## Which Option Should I Use?

| Scenario | Recommended Option |
|----------|-------------------|
| Local Development (just testing) | **Option A: gcloud CLI** |
| Local Development (team) | **Option B: Service Account** |
| Production Deployment | **Option B: Service Account** |
| CI/CD Pipeline | **Option B: Service Account** |

**Recommendation:** Start with **Option A (gcloud CLI)** to test quickly, then set up **Option B (Service Account)** for production.

---

## Quick Command Reference

```bash
# Check if authenticated
gcloud auth list

# Check application default credentials
gcloud auth application-default print-access-token

# Revoke credentials
gcloud auth application-default revoke

# Re-authenticate
gcloud auth application-default login --project client-mvp-d8d1a

# Test Firebase connection
npm run dev
# Then try creating a project
```

---

## Status After Setup

✅ Firebase Admin SDK authenticated  
✅ Can write to Firestore from backend  
✅ Workflow generation works  
✅ Project data persists  

You're ready to go! 🚀
