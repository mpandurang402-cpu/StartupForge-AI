# Quick Reference - StartupForge AI Backend

Fast lookup guide for common tasks and code patterns.

---

## 🔥 Firebase Commands

```bash
# Login to Firebase
firebase login

# Initialize Firestore
firebase init firestore

# Deploy security rules
firebase deploy --only firestore:rules

# Deploy indexes
firebase deploy --only firestore:indexes

# Deploy everything
firebase deploy

# View Firestore logs
firebase firestore:logs
```

---

## 🔐 Authentication Patterns

### Sign Up
```typescript
import { useAuth } from '@/hooks/useAuth';

const { signUp } = useAuth();

await signUp(email, password, displayName);
```

### Sign In
```typescript
const { signIn } = useAuth();

await signIn(email, password);
```

### Google Sign-In
```typescript
const { signInWithGoogle } = useAuth();

await signInWithGoogle();
```

### Sign Out
```typescript
const { signOut } = useAuth();

await signOut();
```

### Get Current User
```typescript
const { user, loading } = useAuth();

if (loading) return <Loading />;
if (!user) return <Login />;

// user.uid, user.email, user.displayName
```

### Protect a Page
```typescript
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div>Protected content</div>
    </ProtectedRoute>
  );
}
```

---

## 📦 Project CRUD Operations

### Create Project
```typescript
import { createProject } from '@/services/project.service';
import { useAuth } from '@/hooks/useAuth';

const { user } = useAuth();

const projectId = await createProject(user.uid, {
  title: "My Project",
  idea: "Description",
  industry: "saas",
  targetAudience: "Developers"
});
```

### Get User Projects
```typescript
import { getUserProjects } from '@/services/project.service';

const projects = await getUserProjects(user.uid);
```

### Get Single Project
```typescript
import { getProject } from '@/services/project.service';

const project = await getProject(projectId, user.uid);
```

### Update Project
```typescript
import { updateProject } from '@/services/project.service';

await updateProject(projectId, user.uid, {
  title: "Updated Title",
  status: "completed",
  startupScore: 85
});
```

### Delete Project
```typescript
import { deleteProject } from '@/services/project.service';

await deleteProject(projectId, user.uid);
```

### Archive Project
```typescript
import { archiveProject } from '@/services/project.service';

await archiveProject(projectId, user.uid);
```

### Restore Project
```typescript
import { restoreProject } from '@/services/project.service';

await restoreProject(projectId, user.uid);
```

### Duplicate Project
```typescript
import { duplicateProject } from '@/services/project.service';

const newProjectId = await duplicateProject(projectId, user.uid);
```

### Get Project Report
```typescript
import { getProjectReport } from '@/services/project.service';

const report = await getProjectReport(projectId, user.uid);
// report.research, report.prd, report.architecture, etc.
```

---

## 🎨 UI Patterns

### Show Toast Notification
```typescript
import { toast } from 'sonner';

// Success
toast.success("Project created successfully!");

// Error
toast.error("Failed to create project");

// Info
toast.info("Processing...");

// Loading (with promise)
toast.promise(
  createProject(userId, data),
  {
    loading: 'Creating project...',
    success: 'Project created!',
    error: 'Failed to create'
  }
);
```

### Loading State
```typescript
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async () => {
  setIsLoading(true);
  try {
    await someAsyncOperation();
  } catch (error) {
    console.error(error);
  } finally {
    setIsLoading(false);
  }
};

<Button disabled={isLoading}>
  {isLoading ? <Loader2 className="animate-spin" /> : "Submit"}
</Button>
```

### Error Handling
```typescript
try {
  await operation();
} catch (error: any) {
  console.error("Error:", error);
  
  if (error.message.includes("Unauthorized")) {
    toast.error("Access denied");
    router.push("/dashboard");
  } else if (error.code === "not-found") {
    toast.error("Resource not found");
  } else {
    toast.error("Something went wrong");
  }
}
```

---

## 🗄️ Firestore Patterns

### Direct Firestore Query
```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/firebase/firebase-config';

const q = query(
  collection(db, "projects"),
  where("userId", "==", userId),
  where("status", "==", "completed")
);

const snapshot = await getDocs(q);
const projects = snapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
}));
```

### Real-time Listener
```typescript
import { onSnapshot } from 'firebase/firestore';

useEffect(() => {
  const q = query(
    collection(db, "projects"),
    where("userId", "==", user.uid)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const projects = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setProjects(projects);
  });

  return () => unsubscribe();
}, [user]);
```

### Batch Write
```typescript
import { writeBatch, doc } from 'firebase/firestore';
import { db } from '@/firebase/firebase-config';

const batch = writeBatch(db);

batch.set(doc(db, "projects", projectId), projectData);
batch.set(doc(db, "projectReports", reportId), reportData);

await batch.commit();
```

---

## 🛡️ Security Rules Patterns

### User can only read/write their own data
```javascript
match /collection/{docId} {
  allow read, write: if request.auth.uid == resource.data.userId;
}
```

### User can create with their UID
```javascript
match /collection/{docId} {
  allow create: if request.auth.uid == request.resource.data.userId;
}
```

### Validate data on write
```javascript
match /projects/{projectId} {
  allow write: if request.auth != null
    && request.resource.data.userId == request.auth.uid
    && request.resource.data.title is string
    && request.resource.data.title.size() > 0;
}
```

---

## 🔍 Debugging

### Check Auth State
```typescript
import { auth } from '@/firebase/firebase-config';

console.log("Current user:", auth.currentUser);
console.log("User ID:", auth.currentUser?.uid);
console.log("Email:", auth.currentUser?.email);
```

### Check Firestore Connection
```typescript
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/firebase/firebase-config';

try {
  const testDoc = await getDoc(doc(db, "users", "test"));
  console.log("Firestore connected");
} catch (error) {
  console.error("Firestore error:", error);
}
```

### Enable Firebase Debugging
```typescript
// Add to firebase-config.ts for development
import { connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator } from 'firebase/firestore';

if (process.env.NODE_ENV === 'development') {
  connectAuthEmulator(auth, "http://localhost:9099");
  connectFirestoreEmulator(db, "localhost", 8080);
}
```

---

## 📱 Environment Variables

### Local Development (.env.local)
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Access in Code
```typescript
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
```

---

## 🚀 Common Workflows

### New User Registration Flow
1. User fills sign-up form
2. `signUp(email, password, displayName)` called
3. Firebase Auth creates user
4. User document created in Firestore
5. User logged in automatically
6. Redirect to dashboard

### Create Project Flow
1. User clicks "New Project"
2. Modal opens with form
3. User fills project details
4. `createProject(userId, data)` called
5. Project created in Firestore
6. Empty report created
7. Success toast shown
8. Redirect to project page
9. Dashboard refreshed

### View Project Flow
1. User clicks project card
2. Navigate to `/dashboard/projects/[id]`
3. `ProtectedRoute` checks auth
4. `getProject(id, userId)` loads data
5. `getProjectReport(id, userId)` loads report
6. Ownership validated
7. Project displayed

---

## 🧪 Testing Checklist

```bash
# Test authentication
✓ Sign up with email
✓ Sign in with email
✓ Sign in with Google
✓ Sign out
✓ Refresh page (session persists)

# Test projects
✓ Create project
✓ View projects list
✓ View single project
✓ Update project
✓ Delete project
✓ Can't access other users' projects

# Test security
✓ Can't access dashboard without auth
✓ Redirect to login when not authenticated
✓ Firestore rules block unauthorized access
```

---

## 📊 Performance Tips

### Optimize Queries
```typescript
// ❌ Bad - Fetches all projects
const projects = await getDocs(collection(db, "projects"));

// ✅ Good - Filters by user
const projects = await getDocs(
  query(collection(db, "projects"), where("userId", "==", userId))
);
```

### Use Indexes
```bash
# Deploy composite indexes
firebase deploy --only firestore:indexes
```

### Paginate Large Lists
```typescript
import { limit, startAfter } from 'firebase/firestore';

const q = query(
  collection(db, "projects"),
  where("userId", "==", userId),
  orderBy("createdAt", "desc"),
  limit(10)
);
```

---

## 🆘 Quick Fixes

### "Permission denied"
```bash
firebase deploy --only firestore:rules
```

### "Missing index"
```bash
firebase deploy --only firestore:indexes
# Or click the link in error message
```

### "Module not found"
```bash
npm install
```

### "Build failed"
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Google Sign-In popup blocked
1. Enable popups in browser
2. Add domain to Firebase authorized domains
3. Check OAuth redirect URIs

---

## 📞 Support Links

- **Firebase Console:** https://console.firebase.google.com
- **Firebase Docs:** https://firebase.google.com/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Firestore Rules Reference:** https://firebase.google.com/docs/firestore/security/rules-conditions

---

**Keep this file handy for quick reference while developing!** 🚀
