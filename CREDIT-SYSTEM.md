# Credit System Implementation Guide

## Overview

The credit-based system has been implemented to manage workflow generation usage. Users consume credits when generating AI blueprints for their startup projects.

## Credit Costs

| Action | Credit Cost |
|--------|-------------|
| Full Workflow Generation | 10 credits |
| Single Step Regeneration | 2 credits per step |

## User Credit Balance

### New Users
- **Initial Credits**: 50 credits (given when account is created)
- This allows 5 full workflow generations or 25 single step regenerations

### Existing Users
- Existing users will default to **0 credits** until credits are manually added
- Use the admin script to add credits to existing users

## Database Schema

### Users Collection
Each user document now includes:
```typescript
{
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  provider: 'password' | 'google.com';
  credits: number;  // NEW FIELD
  createdAt: timestamp;
  updatedAt: timestamp;
}
```

### Credit Transactions Collection
New collection to track all credit operations:
```typescript
{
  id: string;
  userId: string;
  amount: number;  // Negative for deductions, positive for additions
  type: 'deduction' | 'addition' | 'initial' | 'purchase';
  reason: string;
  projectId?: string;
  metadata?: {
    executionId?: string;
    steps?: string[];
    tokenUsage?: object;
    // ... other metadata
  };
  createdAt: timestamp;
}
```

## API Changes

### `/api/workflow/generate` Endpoint

**New Behavior:**
1. Calculates credit cost based on request (full workflow vs. specific steps)
2. Checks if user has enough credits
3. Returns `402 Payment Required` if insufficient credits
4. Executes workflow if credits are sufficient
5. Deducts credits only after successful completion
6. Returns new credit balance in response

**Error Response (Insufficient Credits):**
```json
{
  "error": "Insufficient credits",
  "required": 10,
  "available": 5,
  "message": "You need 10 credits to generate this workflow. You currently have 5 credits."
}
```

**Success Response:**
```json
{
  "type": "result",
  "success": true,
  "projectId": "...",
  "executionId": "...",
  "creditsDeducted": 10,
  "newCreditBalance": 40,
  "data": { ... }
}
```

## UI Components

### Credit Display (Navbar)
- **Location**: Dashboard navbar (top right)
- **Shows**: Current credit balance with icon
- **Visual Indicators**:
  - 🟢 Green: 10+ credits (healthy)
  - 🟠 Orange: 1-9 credits (low)
  - 🔴 Red: 0 credits (out)
- **Tooltip**: Shows credit costs and current balance

### Credit Warnings
- Low credit warning when balance < 10
- Out of credits warning when balance = 0
- Credits display updates automatically after generation

## Admin Operations

### Adding Credits to Users

**Using the Admin Script:**
```bash
node scripts/add-credits-to-user.js <userId> <amount> [reason]
```

**Examples:**
```bash
# Add 100 promotional credits
node scripts/add-credits-to-user.js 69KSVC0u6RU7kuqOoLe4mJRK6vx1 100 "Promotional credits"

# Add 50 credits for testing
node scripts/add-credits-to-user.js atharvaTestUserId 50 "Testing credits"

# Add 1000 credits for enterprise plan
node scripts/add-credits-to-user.js enterpriseUserId 1000 "Enterprise plan subscription"
```

**Requirements:**
- Firebase Admin SDK credentials file: `firebase-admin-key.json` in project root
- Node.js installed
- `firebase-admin` package installed

### Manual Database Update (Alternative)
1. Go to Firebase Console → Firestore Database
2. Navigate to `users/{userId}`
3. Update the `credits` field manually
4. Optionally add a transaction record in `creditTransactions`

## Firestore Security Rules

The following rules have been added:

```javascript
// Credit transactions collection
match /creditTransactions/{transactionId} {
  allow get: if isAuthenticated() && resource.data.userId == request.auth.uid;
  allow list: if isAuthenticated();
  allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
  allow update: if false; // Transactions are immutable
  allow delete: if false; // Transactions cannot be deleted
}
```

**Deploy Updated Rules:**
```bash
firebase deploy --only firestore:rules
```

## Testing the System

### 1. Test New User Registration
```bash
# Register a new user
# Check Firestore - should have 50 initial credits
```

### 2. Test Workflow Generation
```bash
# Generate a project workflow
# Credits should be deducted after successful generation
# Check credit display updates in navbar
```

### 3. Test Insufficient Credits
```bash
# Set user credits to 5 in Firestore
# Try to generate full workflow (costs 10)
# Should receive 402 error with proper message
```

### 4. Test Credit Addition Script
```bash
node scripts/add-credits-to-user.js <your-user-id> 100 "Test credits"
# Check Firestore for updated balance
# Refresh app to see updated credits in navbar
```

## Integration with Pricing Plans

The credit system is designed to support future subscription plans:

### Suggested Plan Structure

**Free Tier:**
- 50 initial credits (one-time)
- ~5 project generations
- Perfect for trying the platform

**Founder Plan ($49/month):**
- 500 credits/month
- ~50 project generations
- ~250 step regenerations
- Matches the "Unlimited projects" promise in current pricing

**Team Plan (Custom):**
- 2000+ credits/month
- High-volume usage
- Custom credit packages

### Future Enhancements
1. **Subscription Management**
   - Monthly credit refresh based on plan
   - Credit rollover options
   - Usage analytics

2. **Credit Purchase**
   - One-time credit packages
   - Payment integration (Stripe)
   - Credit purchase history

3. **Credit Notifications**
   - Email alerts for low credits
   - In-app notifications
   - Usage reports

4. **Admin Dashboard**
   - View user credit balances
   - Bulk credit operations
   - Transaction history reports

## Troubleshooting

### Users Can't See Credits
- Check if `CreditDisplay` component is imported in navbar
- Verify user document has `credits` field
- Check browser console for errors

### Credits Not Deducted
- Verify workflow completed successfully
- Check API logs for credit deduction errors
- Ensure Firestore rules allow transaction writes

### Existing Users Have 0 Credits
- This is expected behavior
- Use admin script to add credits
- Or update Firestore manually

### 402 Payment Required Errors
- User needs more credits
- Add credits using admin script
- Or direct user to purchase credits (when implemented)

## Files Modified/Created

### New Files
- `services/credit.service.ts` - Credit management service
- `components/dashboard/credit-display.tsx` - Credit UI component
- `scripts/add-credits-to-user.js` - Admin script for adding credits
- `CREDIT-SYSTEM.md` - This documentation

### Modified Files
- `types/auth.ts` - Added `credits` field to User interface
- `services/auth.service.ts` - Initialize new users with 50 credits
- `app/api/workflow/generate/route.ts` - Credit checking and deduction
- `components/dashboard/dashboard-navbar.tsx` - Added credit display
- `firestore.rules` - Added creditTransactions rules

## Next Steps

1. **Deploy Firestore Rules**
   ```bash
   firebase deploy --only firestore:rules
   ```

2. **Add Credits to Existing Users**
   ```bash
   node scripts/add-credits-to-user.js <userId> <amount>
   ```

3. **Test the System**
   - Create a new account → verify 50 initial credits
   - Generate a workflow → verify credits deducted
   - Try with insufficient credits → verify error handling

4. **Future Implementation**
   - Payment integration for credit purchases
   - Subscription plan management
   - Admin dashboard for credit management
   - Usage analytics and reporting

## Support

For issues or questions:
1. Check Firestore for user credit balance
2. Review API logs for credit operation errors
3. Verify Firestore security rules are deployed
4. Check that Firebase Admin SDK is properly configured
