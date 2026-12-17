# Firebase Setup Guide for StartupForge AI

This guide will help you set up Firebase Authentication and Firestore for the StartupForge AI application.

## Prerequisites

1. Node.js installed (v18+)
2. Firebase CLI installed: `npm install -g firebase-tools`
3. A Firebase project created at [Firebase Console](https://console.firebase.google.com/)

## Step 1: Firebase Project Configuration

The Firebase configuration is already set in `firebase/firebase-config.ts`. If you need to use a different Firebase project:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings > General
4. Scroll down to "Your apps" and select the web app
5. Copy the configuration object
6. Replace the `firebaseConfig` in `firebase/firebase-config.ts`

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** sign-in method
4. Enable **Google** sign-in method:
   - Click on Google provider
   - Toggle "Enable"
   - Add your project support email
   - Save

## Step 3: Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **Create Database**
3. Choose **Start in production mode** (we'll deploy security rules)
4. Select a location closest to your users
5. Click **Enable**

## Step 4: Deploy Firestore Security Rules

Deploy the security rules to protect your database:

```bash
firebase login
firebase init firestore
# Select your Firebase project
# Accept default file names (firestore.rules and firestore.indexes.json)
firebase deploy --only firestore:rules
```

The security rules ensure:
- Only authenticated users can access Firestore
- Users can only read/write their own data
- Users cannot access other users' projects or data

## Step 5: Deploy Firestore Indexes

Deploy the composite indexes for optimized queries:

```bash
firebase deploy --only firestore:indexes
```

This will create indexes for:
- Querying user projects by status and date
- Querying archived projects
- Querying project reports
- Querying project chats

## Step 6: Environment Variables (Optional)

For production deployment, you may want to use environment variables:

Create a `.env.local` file:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Then update `firebase/firebase-config.ts` to use environment variables.

## Step 7: Test Authentication

1. Start the development server: `npm run dev`
2. Navigate to `/sign-up`
3. Create a test account
4. Verify you're redirected to `/dashboard`
5. Test logout functionality
6. Test Google Sign-in

## Step 8: Verify Firestore Data

1. Go to Firestore Database in Firebase Console
2. You should see collections being created:
   - `users` - User profile data
   - `projects` - User projects
   - `projectReports` - Project reports (empty initially)
   - `projectChats` - Chat messages (for future AI integration)

## Firestore Collections Schema

### users
- `uid` (string) - User ID
- `email` (string) - User email
- `displayName` (string) - User display name
- `photoURL` (string) - User photo URL
- `provider` (string) - Auth provider (password, google.com)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### projects
- `userId` (string) - Owner user ID
- `title` (string) - Project name
- `idea` (string) - Startup idea description
- `industry` (string) - Industry category
- `targetAudience` (string) - Target audience
- `status` (string) - draft | generating | completed | failed
- `startupScore` (number) - 0-100 score
- `isArchived` (boolean) - Archive status
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### projectReports
- `projectId` (string) - Associated project ID
- `userId` (string) - Owner user ID
- `research` (string) - Market research (AI generated)
- `validation` (string) - Idea validation (AI generated)
- `prd` (string) - Product Requirements Document (AI generated)
- `architecture` (string) - System architecture (AI generated)
- `roadmap` (string) - Development roadmap (AI generated)
- `database` (string) - Database design (AI generated)
- `apiDesign` (string) - API design (AI generated)
- `codePlan` (string) - Code implementation plan (AI generated)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### projectChats (for future AI chat feature)
- `projectId` (string) - Associated project ID
- `userId` (string) - Owner user ID
- `role` (string) - user | assistant | system
- `content` (string) - Message content
- `createdAt` (timestamp)

## Security Best Practices

✅ **Implemented:**
- Firebase security rules restrict data access by user ID
- All database queries filter by authenticated user ID
- Auth state persistence handles page refreshes
- Protected routes redirect unauthenticated users
- Form validation and error handling

⚠️ **Additional Recommendations:**
- Enable Firebase App Check for production
- Set up Firebase monitoring and alerts
- Implement rate limiting for API calls
- Use Firebase Extensions for common functionality
- Regular security audits of Firestore rules

## Troubleshooting

### "Permission Denied" Error
- Ensure Firestore security rules are deployed
- Check that user is authenticated
- Verify userId matches in queries

### "Missing Index" Error
- Deploy Firestore indexes: `firebase deploy --only firestore:indexes`
- Or click the link in the error to create the index automatically

### Google Sign-in Popup Blocked
- Enable popups in browser settings
- Add your domain to authorized domains in Firebase Console

### Auth State Not Persisting
- Check that cookies are enabled
- Verify Firebase Auth domain is correct
- Clear browser cache and try again

## Next Steps

After Firebase is set up, you can:

1. ✅ Test user registration and login
2. ✅ Create and manage projects
3. ✅ Test CRUD operations (Create, Read, Update, Delete)
4. 🔄 Integrate AI agents (next phase)
5. 🔄 Implement LangGraph workflow (next phase)
6. 🔄 Add real-time chat functionality (next phase)

## Support

For Firebase-specific issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)

For application-specific issues:
- Check the console for detailed error messages
- Verify Firestore rules and indexes are deployed
- Review the authentication flow in the code
