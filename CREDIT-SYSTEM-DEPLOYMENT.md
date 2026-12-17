# Credit System - Quick Deployment Guide

## 🚀 Quick Start (5 Steps)

### Step 1: Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
```

This adds security rules for the new `creditTransactions` collection.

### Step 2: Add Credits to Existing Users

**Option A: Using Admin Script (Recommended)**
```bash
# First, ensure you have firebase-admin-key.json in project root
# If not, download it from Firebase Console → Project Settings → Service Accounts

# Install firebase-admin if not already installed
npm install firebase-admin

# Add credits to your user account
node scripts/add-credits-to-user.js 69KSVC0u6RU7kuqOoLe4mJRK6vx1 100 "Initial credits"
```

**Option B: Manual via Firebase Console**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project: `client-mvp-d8d1a`
3. Go to Firestore Database
4. Navigate to `users` collection → Select your user document
5. Click "Add field" or edit existing
6. Add field: `credits` (number) = `100`
7. Click "Update"

### Step 3: Test New User Registration
Create a new account - it should automatically get 50 credits.

### Step 4: Test Credit Deduction
1. Log in to the dashboard
2. Check credit display in navbar (top right)
3. Generate a new project workflow
4. Verify credits are deducted after generation
5. Check navbar shows updated balance

### Step 5: Verify Everything Works
- ✅ New users get 50 initial credits
- ✅ Credits display in navbar
- ✅ Workflow generation deducts credits
- ✅ Insufficient credits show proper error
- ✅ Credit transactions are recorded in Firestore

---

## 📊 Credit Costs Reference

| Action | Credits |
|--------|---------|
| New user signup | +50 (initial) |
| Full workflow generation | -10 |
| Single step regeneration | -2 per step |

---

## 🔧 Admin Commands

### Add Credits to User
```bash
node scripts/add-credits-to-user.js <userId> <amount> [reason]
```

### Find User ID
1. Firebase Console → Authentication → Users
2. Click on user → Copy UID

### Examples
```bash
# Give promotional credits
node scripts/add-credits-to-user.js abc123xyz 500 "Promo: Early adopter"

# Refund for failed generation
node scripts/add-credits-to-user.js abc123xyz 10 "Refund: Generation failed"

# Testing credits
node scripts/add-credits-to-user.js abc123xyz 1000 "Testing account"
```

---

## 🐛 Quick Troubleshooting

### Problem: User has 0 credits
**Solution**: Existing users default to 0. Add credits manually.
```bash
node scripts/add-credits-to-user.js <userId> 100
```

### Problem: Credits not showing in navbar
**Solution**: Refresh the page or clear cache.

### Problem: "Insufficient credits" error
**Solution**: Add more credits to the user account.

### Problem: Credits not deducted after generation
**Solution**: Check if generation completed successfully. Credits only deduct on success.

### Problem: Admin script error "User not found"
**Solution**: Verify user ID is correct. Check Firebase Console → Authentication.

### Problem: Permission denied on creditTransactions
**Solution**: Deploy firestore rules:
```bash
firebase deploy --only firestore:rules
```

---

## 📱 What Users See

### Before Generation
- Credit balance visible in navbar
- Can see current balance (e.g., "50")
- Tooltip shows costs

### During Generation
- Generation progress shown
- Credits not yet deducted

### After Generation (Success)
- Credits deducted (10 for full workflow)
- Balance updates in navbar
- Success message shown

### After Generation (Insufficient Credits)
- Error message: "You need 10 credits to generate this workflow. You currently have 5 credits."
- No credits deducted
- User can add more credits (contact admin)

---

## 🔐 Security

✅ **What's Protected:**
- Users can only see their own credits
- Users can only see their own transactions
- Transactions are immutable (cannot be edited)
- Transactions cannot be deleted
- Credit operations use Firestore transactions (atomic)

✅ **What's Safe:**
- Credits are checked before generation starts
- Credits only deducted after successful generation
- If generation fails, credits are NOT deducted
- All credit changes are logged in creditTransactions

---

## 📈 Monitoring

### Check User Credits
**Firebase Console:**
1. Firestore Database → users → {userId}
2. Look at `credits` field

### Check Transaction History
**Firebase Console:**
1. Firestore Database → creditTransactions
2. Filter by userId to see user's history

### Monitor Credit Usage
Query creditTransactions collection:
- Filter by `type: "deduction"` for usage
- Filter by `type: "addition"` for top-ups
- Group by `userId` for per-user analytics

---

## 🎯 Testing Checklist

- [ ] Deploy Firestore rules
- [ ] Add credits to existing test user
- [ ] Create new user → verify 50 initial credits
- [ ] View credit display in navbar
- [ ] Generate workflow with sufficient credits
- [ ] Verify credits deducted correctly
- [ ] Try generation with insufficient credits (set credits to 5)
- [ ] Verify proper error message
- [ ] Check creditTransactions in Firestore
- [ ] Add credits using admin script
- [ ] Verify balance updates in UI

---

## 📚 Full Documentation

See `CREDIT-SYSTEM.md` for complete implementation details, architecture, and future enhancements.

---

## 🆘 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review `CREDIT-SYSTEM.md` for detailed info
3. Check Firebase Console for data verification
4. Review browser console for client-side errors
5. Check API logs for server-side errors
