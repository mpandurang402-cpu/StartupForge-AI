/**
 * Server-side credit service using Firebase Admin SDK
 * Only use this in API routes (server-side)
 */

import admin from "firebase-admin";

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "{}"
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
}

const db = admin.firestore();

export const CREDIT_COSTS = {
  FULL_WORKFLOW: 16,
  SINGLE_STEP: 2,
  REGENERATE_STEP: 2,
  SYNTHESIS_AND_REVIEW: 6,
} as const;

/**
 * Get user's current credit balance (server-side)
 */
export async function getUserCreditsAdmin(userId: string): Promise<number> {
  const userDoc = await db.collection("users").doc(userId).get();

  if (!userDoc.exists) {
    throw new Error("User not found");
  }

  return userDoc.data()?.credits ?? 0;
}

/**
 * Check if user has enough credits (server-side)
 */
export async function hasEnoughCreditsAdmin(
  userId: string,
  requiredCredits: number
): Promise<boolean> {
  const currentCredits = await getUserCreditsAdmin(userId);
  return currentCredits >= requiredCredits;
}

/**
 * Deduct credits from user account (server-side with transaction safety)
 */
export async function deductCreditsAdmin(
  userId: string,
  amount: number,
  reason: string,
  projectId?: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number; transactionId: string }> {
  try {
    const result = await db.runTransaction(async (transaction) => {
      const userRef = db.collection("users").doc(userId);
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists) {
        throw new Error("User not found");
      }

      const currentCredits = userDoc.data()?.credits ?? 0;

      if (currentCredits < amount) {
        throw new Error(
          `Insufficient credits. Required: ${amount}, Available: ${currentCredits}`
        );
      }

      const newBalance = currentCredits - amount;

      // Update user credits
      transaction.update(userRef, {
        credits: newBalance,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return newBalance;
    });

    // Record transaction
    const transactionRef = await db.collection("creditTransactions").add({
      userId,
      amount: -amount,
      type: "deduction",
      reason,
      projectId,
      metadata,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(
      `[Credit] Deducted ${amount} credits from user ${userId}. New balance: ${result}`
    );

    return {
      success: true,
      newBalance: result,
      transactionId: transactionRef.id,
    };
  } catch (error: any) {
    console.error("[Credit] Error deducting credits:", error);
    throw error;
  }
}

/**
 * Add credits to user account (server-side)
 */
export async function addCreditsAdmin(
  userId: string,
  amount: number,
  type: "addition" | "initial" | "purchase",
  reason: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number; transactionId: string }> {
  try {
    const result = await db.runTransaction(async (transaction) => {
      const userRef = db.collection("users").doc(userId);
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists) {
        throw new Error("User not found");
      }

      const currentCredits = userDoc.data()?.credits ?? 0;
      const newBalance = currentCredits + amount;

      // Update user credits
      transaction.update(userRef, {
        credits: newBalance,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return newBalance;
    });

    // Record transaction
    const transactionRef = await db.collection("creditTransactions").add({
      userId,
      amount: amount,
      type,
      reason,
      metadata,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(
      `[Credit] Added ${amount} credits to user ${userId}. New balance: ${result}`
    );

    return {
      success: true,
      newBalance: result,
      transactionId: transactionRef.id,
    };
  } catch (error: any) {
    console.error("[Credit] Error adding credits:", error);
    throw error;
  }
}

/**
 * Calculate credit cost for workflow generation
 */
export function calculateWorkflowCost(steps?: string[]): number {
  if (!steps || steps.length === 0) return CREDIT_COSTS.FULL_WORKFLOW;

  // Every generation now includes business feasibility, cross-agent synthesis,
  // an independent quality review and (when required) one controlled revision.
  return steps.length * CREDIT_COSTS.SINGLE_STEP + CREDIT_COSTS.SYNTHESIS_AND_REVIEW;
}
