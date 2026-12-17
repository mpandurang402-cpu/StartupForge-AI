# Razorpay Payment Integration - Quick Start

## ✅ Setup Complete!

Razorpay payment integration with Indian pricing is ready to use.

---

## 🚀 Test It Now (3 Steps)

### Step 1: Start the Development Server

```bash
npm run dev
```

Open: http://localhost:3000

### Step 2: Navigate to Credits Page

**Option A:** From Landing Page
1. Click on "Pricing" in navigation
2. Click "Get Started" on any plan
3. Sign up/Sign in
4. You'll be on the credits purchase page

**Option B:** Direct Link
1. Sign in to your account
2. Go to: http://localhost:3000/dashboard/credits

### Step 3: Make a Test Purchase

1. Click "Purchase Now" on any plan
2. Razorpay checkout will open
3. Use test card details:
   - **Card Number**: `4111 1111 1111 1111`
   - **Expiry**: Any future date (e.g., 12/25)
   - **CVV**: Any 3 digits (e.g., 123)
   - **Name**: Any name
4. Click "Pay"
5. ✨ Credits added instantly!

---

## 💰 Pricing (Test Mode)

| Package | Credits | Price |
|---------|---------|-------|
| Starter Pack | 50 | ₹499 |
| Professional | 500 | ₹3,999 |
| Enterprise | 2000 | ₹12,999 |

**Note:** Currently in test mode - no real money charged!

---

## 🎯 What to Test

### Basic Flow
- [ ] Can see pricing on landing page
- [ ] Can navigate to credits purchase page
- [ ] Razorpay checkout opens
- [ ] Test payment succeeds
- [ ] Success message appears
- [ ] Credits added to balance
- [ ] Navbar updates immediately

### UI/UX
- [ ] Credit display in navbar works
- [ ] "Buy Credits" button visible
- [ ] Pricing cards look good
- [ ] Payment modal opens smoothly
- [ ] Success toast shows

### Security
- [ ] Payment verified on server
- [ ] Credits added only after verification
- [ ] Payment recorded in Firestore
- [ ] Transaction logged

### Check Firestore
1. Go to Firebase Console
2. Check `payments` collection for new records
3. Check `creditTransactions` for purchase record
4. Check `users/{userId}` for updated credit balance

---

## 🔍 Verify Payment Flow

### 1. Check Browser Console (F12)

Look for logs:
```
[Payment] Creating order for: {planId, userId, email}
[Payment] Order created: order_xxx
[Payment] Payment successful: {response}
[Payment] Signature verified successfully
[Payment] Credits added successfully
```

### 2. Check Firebase Console

**Payments Collection:**
- New payment document created
- Status: "completed"
- Contains Razorpay order ID, payment ID, signature

**Credit Transactions:**
- New transaction with type "purchase"
- Amount matches purchased credits
- Metadata includes payment details

**Users Collection:**
- Your user document
- `credits` field updated with new balance

---

## 🐛 Troubleshooting

### Razorpay script not loading
```
Error: Razorpay is not defined
Solution: Check NEXT_PUBLIC_RAZORPAY_KEY_ID in .env
```

### Payment succeeds but credits not added
```
Check: Browser console for errors
Check: /api/payment/verify response
Check: Firestore payment status
```

### Signature verification fails
```
Check: RAZORPAY_KEY_SECRET is correct
Check: Server logs in terminal
```

---

## 📁 Important Files

### Frontend
- `/app/dashboard/credits/page.tsx` - Credits purchase page
- `/components/pricing/pricing-card.tsx` - Individual pricing card
- `/components/landing/pricing-section.tsx` - Landing page pricing

### Backend
- `/app/api/payment/create-order/route.ts` - Creates Razorpay order
- `/app/api/payment/verify/route.ts` - Verifies and processes payment

### Services
- `/services/payment.service.ts` - Payment utilities
- `/services/credit.service.ts` - Credit management
- `/lib/pricing-plans.ts` - Pricing configuration

### Config
- `.env` - Razorpay keys (test mode)
- `firestore.rules` - Security rules for payments

---

## 🎨 UI Features

### Navbar Credit Display
- Shows current balance
- Color-coded (green/orange/red)
- "Buy Credits" button
- Tooltip with cost breakdown

### Credits Purchase Page
- 3 pricing tiers
- Clear credit counts
- Per-credit cost shown
- Popular plan highlighted
- Security badges
- Usage explanation

### Razorpay Checkout
- Professional UI
- Multiple payment methods
- Secure badge
- Test mode indicator

---

## 🔐 Test Card Details (More Options)

### Success Cards
```
Card: 4111 1111 1111 1111
Card: 5555 5555 5555 4444 (Mastercard)
Card: 3714 4963 5398 431 (Amex)
```

### Test UPI
```
UPI ID: success@razorpay
```

### Test Wallets
- Any test wallet will succeed in test mode

### Failure Testing
```
Card: 4000 0000 0000 0002 (Payment fails)
Use this to test error handling
```

---

## 📊 Expected Behavior

### On Successful Payment

1. **Immediate Feedback**
   - Success toast notification
   - "Payment successful! X credits added"

2. **UI Updates**
   - Credit balance in navbar updates
   - Page may refresh to show new balance

3. **Database Changes**
   - Payment status: "completed"
   - User credits increased
   - Transaction recorded

### On Failed Payment

1. **User Notification**
   - Error toast with message
   - "Payment failed. Please try again."

2. **Database State**
   - Payment status: "failed"
   - No credits added
   - User can retry

---

## 🚦 Next Steps

### After Testing

1. ✅ Verify all test payments work
2. ✅ Check Firestore records
3. ✅ Test error scenarios
4. ✅ Verify credit display updates

### Before Going Live

1. [ ] Complete Razorpay KYC verification
2. [ ] Get live API keys from Razorpay
3. [ ] Update `.env` with live keys
4. [ ] Test with small real payment
5. [ ] Announce to users!

---

## 💡 Tips

### For Development
- Keep browser console open
- Check Firestore after each payment
- Test all 3 pricing tiers
- Try different payment methods
- Test on different devices

### For Production
- Start with small test purchase
- Monitor first few payments closely
- Have customer support ready
- Document refund process
- Set up payment alerts

---

## 📞 Need Help?

### Resources
- **Full Documentation**: `RAZORPAY-PAYMENT-INTEGRATION.md`
- **Credit System Docs**: `CREDIT-SYSTEM.md`
- **Razorpay Docs**: https://razorpay.com/docs

### Common Questions

**Q: Is real money being charged?**  
A: No! You're in test mode. Use test card details.

**Q: How do I switch to production?**  
A: Get live keys from Razorpay, update `.env`, redeploy.

**Q: Where are payments stored?**  
A: Firestore `payments` collection.

**Q: How long do credits last?**  
A: Forever! Credits never expire.

**Q: Can I offer discounts?**  
A: Yes, modify pricing in `lib/pricing-plans.ts`.

---

## ✨ You're All Set!

Your Razorpay integration is:
- ✅ Fully functional
- ✅ Secure
- ✅ Ready for testing
- ✅ Production-ready architecture

**Happy testing! 🎉**

Start with test payments, verify everything works, then go live when ready.
