/**
 * Admin script to add credits to a user account
 * 
 * Usage:
 * node scripts/add-credits-to-user.js <userId> <amount> [reason]
 * 
 * Example:
 * node scripts/add-credits-to-user.js 69KSVC0u6RU7kuqOoLe4mJRK6vx1 100 "Promotional credits"
 */

const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
if (!admin.apps.length) {
  const serviceAccount = require(path.join(__dirname, '../firebase-admin-key.json'));
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

async function addCreditsToUser(userId, amount, reason = 'Manual credit addition') {
  try {
    console.log(`\n=== Adding Credits ===`);
    console.log(`User ID: ${userId}`);
    console.log(`Amount: ${amount}`);
    console.log(`Reason: ${reason}\n`);

    // Get user document
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      console.error(`❌ Error: User ${userId} not found`);
      process.exit(1);
    }

    const userData = userDoc.data();
    const currentCredits = userData.credits || 0;
    const newBalance = currentCredits + amount;

    console.log(`Current balance: ${currentCredits}`);
    console.log(`Adding: ${amount}`);
    console.log(`New balance: ${newBalance}`);

    // Update user credits using transaction
    await db.runTransaction(async (transaction) => {
      transaction.update(userRef, {
        credits: newBalance,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Record transaction
      const transactionRef = db.collection('creditTransactions').doc();
      transaction.set(transactionRef, {
        userId,
        amount: amount,
        type: 'addition',
        reason,
        metadata: {
          addedBy: 'admin-script',
          previousBalance: currentCredits,
        },
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    console.log(`\n✅ Successfully added ${amount} credits to user ${userId}`);
    console.log(`New balance: ${newBalance}`);
    
  } catch (error) {
    console.error(`\n❌ Error:`, error.message);
    process.exit(1);
  }
}

// Get command line arguments
const args = process.argv.slice(2);

if (args.length < 2) {
  console.error('Usage: node scripts/add-credits-to-user.js <userId> <amount> [reason]');
  console.error('\nExample:');
  console.error('node scripts/add-credits-to-user.js 69KSVC0u6RU7kuqOoLe4mJRK6vx1 100 "Promotional credits"');
  process.exit(1);
}

const userId = args[0];
const amount = parseInt(args[1], 10);
const reason = args[2] || 'Manual credit addition';

if (isNaN(amount) || amount <= 0) {
  console.error('Error: Amount must be a positive number');
  process.exit(1);
}

addCreditsToUser(userId, amount, reason)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
