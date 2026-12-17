import {
  doc,
  getDoc,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";
import { db } from "@/firebase/firebase-config";

export interface CreditTransaction {
  id?: string;
  userId: string;
  amount: number; // Negative for deductions, positive for additions
  type: "deduction" | "addition" | "initial" | "purchase";
  reason: string;
  projectId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export const CREDIT_COSTS = {
  FULL_WORKFLOW: 16,
  SINGLE_STEP: 2,
  REGENERATE_STEP: 2,
  SYNTHESIS_AND_REVIEW: 6,
} as const;

/**
 * Get user's current credit balance
 */
export async function getUserCredits(userId: string): Promise<number> {
  const userRef = doc(db, "users", userId);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    throw new Error("User not found");
  }

  return userDoc.data().credits ?? 0;
}

/**
 * Check if user has enough credits
 */
export async function hasEnoughCredits(
  userId: string,
  requiredCredits: number
): Promise<boolean> {
  const currentCredits = await getUserCredits(userId);
  return currentCredits >= requiredCredits;
}

/**
 * Deduct credits from user account (with transaction safety)
 */
export async function deductCredits(
  userId: string,
  amount: number,
  reason: string,
  projectId?: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number; transactionId: string }> {
  const userRef = doc(db, "users", userId);

  try {
    const result = await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists()) {
        throw new Error("User not found");
      }

      const currentCredits = userDoc.data().credits ?? 0;

      if (currentCredits < amount) {
        throw new Error(
          `Insufficient credits. Required: ${amount}, Available: ${currentCredits}`
        );
      }

      const newBalance = currentCredits - amount;

      // Update user credits
      transaction.update(userRef, {
        credits: newBalance,
        updatedAt: serverTimestamp(),
      });

      return newBalance;
    });

    // Record transaction
    const transactionRef = await addDoc(collection(db, "creditTransactions"), {
      userId,
      amount: -amount,
      type: "deduction",
      reason,
      projectId,
      metadata,
      createdAt: serverTimestamp(),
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
 * Add credits to user account
 */
export async function addCredits(
  userId: string,
  amount: number,
  type: "addition" | "initial" | "purchase",
  reason: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number; transactionId: string }> {
  const userRef = doc(db, "users", userId);

  try {
    const result = await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists()) {
        throw new Error("User not found");
      }

      const currentCredits = userDoc.data().credits ?? 0;
      const newBalance = currentCredits + amount;

      // Update user credits
      transaction.update(userRef, {
        credits: newBalance,
        updatedAt: serverTimestamp(),
      });

      return newBalance;
    });

    // Record transaction
    const transactionRef = await addDoc(collection(db, "creditTransactions"), {
      userId,
      amount: amount,
      type,
      reason,
      metadata,
      createdAt: serverTimestamp(),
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
