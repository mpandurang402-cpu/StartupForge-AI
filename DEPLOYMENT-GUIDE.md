# Deployment Guide - StartupForge AI

Complete guide for deploying StartupForge AI with Firebase backend to production.

---

## Prerequisites

- Node.js 18+ installed
- Firebase CLI installed: `npm install -g firebase-tools`
- A Firebase project created
- Vercel account (or another Next.js hosting provider)

---

## Step 1: Firebase Setup

### 1.1 Initialize Firebase

```bash
firebase login
firebase init
```

Select:
- ✅ Firestore
- ✅ Authentication (optional, for additional config)

### 1.2 Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

Verify in Firebase Console:
- Go to **Firestore Database** > **Rules**
- Rules should show user-based access control

### 1.3 Deploy Firestore Indexes

```bash
firebase deploy --only firestore:indexes
```

This creates composite indexes for optimized queries.

### 1.4 Enable Authentication Methods

In Firebase Console:
1. Go to **Authentication** > **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google**:
   - Add project support email
   - Configure OAuth consent screen if needed

### 1.5 Configure Authorized Domains

In Firebase Console:
1. Go to **Authentication** > **Settings** > **Authorized domains**
2. Add your production domain (e.g., `yourdomain.com`)
3. Vercel preview URLs are automatically allowed

---

## Step 2: Environment Variables

### 2.1 Local Development (.env.local)

Create `.env.local` in project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCUUQFnxzjps3PN4zdRbUmFAra4mbUEIho
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=client-mvp-d8d1a.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=client-mvp-d8d1a
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=client-mvp-d8d1a.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=960667324819
NEXT_PUBLIC_FIREBASE_APP_ID=1:960667324819:web:401f2fa0a4928322441866
```

### 2.2 Production Environment (Vercel)

If using different Firebase project for production:

1. Go to Vercel Dashboard > Your Project > Settings > Environment Variables
2. Add all `NEXT_PUBLIC_FIREBASE_*` variables
3. Set scope to "Production"

---

## Step 3: Update Firebase Config (Optional)

If using environment variables, update `firebase/firebase-config.ts`:

```typescript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
```

---

## Step 4: Build & Test Locally

### 4.1 Install Dependencies

```bash
npm install
```

### 4.2 Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 and test:
- ✅ User registration
- ✅ Login
- ✅ Google Sign-In
- ✅ Create project
- ✅ View projects
- ✅ Logout

### 4.3 Build for Production

```bash
npm run build
npm start
```

Test production build locally before deploying.

---

## Step 5: Deploy to Vercel

### Option A: CLI Deployment

```bash
npm install -g vercel
vercel login
vercel
```

Follow prompts to link to your Vercel account.

### Option B: Git Integration (Recommended)

1. Push code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit with Firebase backend"
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. In Vercel Dashboard:
   - Click **New Project**
   - Import your GitHub repository
   - Configure build settings (auto-detected for Next.js)
   - Add environment variables if needed
   - Click **Deploy**

### 5.1 Post-Deployment Checks

After deployment, verify:
- ✅ Landing page loads
- ✅ Sign up works
- ✅ Sign in works
- ✅ Google Sign-In works
- ✅ Dashboard loads
- ✅ Create project works
- ✅ Projects display
- ✅ Logout works

---

## Step 6: Configure OAuth Redirect URIs (Google Sign-In)

### 6.1 Get Your Deployed URL

Your Vercel URL will be something like:
- `https://your-app.vercel.app`
- Or your custom domain: `https://yourdomain.com`

### 6.2 Add to Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your Firebase project
3. Go to **APIs & Services** > **Credentials**
4. Click on your OAuth 2.0 Client ID
5. Add to **Authorized JavaScript origins**:
   - `https://your-app.vercel.app`
   - `https://yourdomain.com` (if custom domain)
6. Add to **Authorized redirect URIs**:
   - `https://client-mvp-d8d1a.firebaseapp.com/__/auth/handler`
7. Save

### 6.3 Add to Firebase Authorized Domains

1. Firebase Console > **Authentication** > **Settings**
2. Under **Authorized domains**, add:
   - `your-app.vercel.app`
   - `yourdomain.com` (if custom domain)

---

## Step 7: Post-Deployment Configuration

### 7.1 Test Production Authentication

1. Visit your deployed URL
2. Create a test account
3. Verify user document created in Firestore
4. Test Google Sign-In
5. Create a test project
6. Verify project saved in Firestore

### 7.2 Monitor Errors

In Vercel Dashboard:
- Go to **Analytics** > **Real-time**
- Check for any runtime errors
- Monitor function invocations

In Firebase Console:
- Go to **Firestore** > check data is being created
- Go to **Authentication** > verify users are being created

### 7.3 Set Up Alerts (Optional)

In Firebase Console:
- Go to **Alerts**
- Enable billing alerts
- Enable security alerts
- Enable performance alerts

---

## Step 8: Custom Domain (Optional)

### 8.1 Add Custom Domain in Vercel

1. Vercel Dashboard > Your Project > **Settings** > **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions

### 8.2 Update Firebase

1. Add domain to Firebase authorized domains (Step 6.3)
2. Update Google OAuth redirect URIs (Step 6.2)

---

## Step 9: Security Hardening

### 9.1 Enable Firebase App Check (Recommended)

1. Firebase Console > **App Check**
2. Click **Get Started**
3. Register your app
4. Choose verification method:
   - **reCAPTCHA Enterprise** (recommended for production)
   - **reCAPTCHA v3** (easier setup)
5. Add App Check SDK to your app (see Firebase docs)

### 9.2 Review Security Rules

Ensure these are deployed:
```bash
firebase deploy --only firestore:rules
```

Rules should enforce:
- ✅ Authentication required
- ✅ User can only access own data
- ✅ No cross-user data access

### 9.3 Enable 2FA (Optional)

In Firebase Console > **Authentication** > **Settings**:
- Enable multi-factor authentication
- Require 2FA for admin users

---

## Step 10: Monitoring & Analytics

### 10.1 Vercel Analytics

Already included via `@vercel/analytics`:
```typescript
import { Analytics } from '@vercel/analytics/next'
```

View in Vercel Dashboard > **Analytics**

### 10.2 Firebase Performance Monitoring (Optional)

```bash
npm install firebase-performance
```

Add to `firebase/firebase-config.ts`:
```typescript
import { getPerformance } from 'firebase/performance';
export const perf = getPerformance(app);
```

### 10.3 Error Tracking (Optional)

Consider integrating:
- **Sentry** - Application monitoring
- **LogRocket** - Session replay
- **Firebase Crashlytics** - Error reporting

---

## Troubleshooting

### Issue: "Permission denied" in Firestore

**Solution:**
```bash
firebase deploy --only firestore:rules
```

### Issue: Google Sign-In popup blocked

**Solution:**
1. Check browser popup settings
2. Verify domain is in Firebase authorized domains
3. Check OAuth redirect URIs are configured

### Issue: "Firebase: Error (auth/unauthorized-domain)"

**Solution:**
1. Add your domain to Firebase Console > Authentication > Settings > Authorized domains
2. Add to Google Cloud Console OAuth settings

### Issue: Projects not loading

**Solution:**
1. Check Firestore indexes are deployed:
```bash
firebase deploy --only firestore:indexes
```
2. Check browser console for errors
3. Verify user is authenticated

### Issue: Build fails on Vercel

**Solution:**
1. Check environment variables are set
2. Ensure all dependencies are in package.json
3. Check build logs for specific errors

---

## Production Checklist

Before going live:

### Security
- [ ] Firestore security rules deployed
- [ ] Firebase App Check enabled
- [ ] Authorized domains configured
- [ ] OAuth redirect URIs configured
- [ ] Environment variables secured

### Performance
- [ ] Firestore indexes deployed
- [ ] Next.js build optimized
- [ ] Images optimized
- [ ] Analytics enabled

### Functionality
- [ ] User registration works
- [ ] Email login works
- [ ] Google Sign-In works
- [ ] Project creation works
- [ ] Project listing works
- [ ] Logout works
- [ ] Route protection works

### Monitoring
- [ ] Error tracking enabled
- [ ] Analytics configured
- [ ] Firebase alerts set up
- [ ] Billing alerts enabled

---

## Maintenance

### Regular Tasks

**Weekly:**
- Monitor Firestore usage
- Check for authentication errors
- Review security alerts

**Monthly:**
- Review Firebase billing
- Update dependencies
- Check for security updates
- Review analytics data

**Quarterly:**
- Security audit
- Performance optimization
- User feedback review
- Feature planning

---

## Scaling Considerations

### When to Upgrade

**Firestore:**
- Free tier: 50K reads/day, 20K writes/day
- Blaze plan: Pay as you go
- Consider upgrading when approaching limits

**Authentication:**
- Free tier: Unlimited authentications
- Phone auth: 10K verifications/month free

**Hosting:**
- Vercel Pro: $20/month for team features
- Consider when team grows or need more resources

### Optimization Tips

1. **Batch writes** - Group Firestore writes
2. **Cache data** - Use React Query or SWR
3. **Lazy load** - Code split large components
4. **CDN** - Use for static assets
5. **Indexes** - Monitor and optimize Firestore queries

---

## Support Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Firebase Docs:** https://firebase.google.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **GitHub Issues:** Create issue in your repository
- **Firebase Support:** https://firebase.google.com/support

---

## Next Phase: AI Integration

After successful deployment, you're ready for:
1. LangGraph workflow implementation
2. OpenAI API integration
3. AI agent development
4. Report generation
5. Chat functionality

The backend foundation is production-ready and scalable for AI features.

---

**Status: 🚀 READY FOR DEPLOYMENT**
