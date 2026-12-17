/**
 * Server-side payment service using Firebase Admin SDK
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

/**
 * Create payment record in Firestore (server-side)
 */
export async function createPaymentRecordAdmin(
  userId: string,
  planId: string,
  credits: number,
  amount: number,
  razorpayOrderId: string
): Promise<string> {
  const paymentRef = await db.collection("payments").add({
    userId,
    planId,
    credits,
    amount,
    currency: "INR",
    status: "created",
    razorpayOrderId,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return paymentRef.id;
}

/**
 * Update payment status (server-side)
 */
export async function updatePaymentStatusAdmin(
  paymentId: string,
  status: "processing" | "completed" | "failed",
  metadata?: Record<string, any>
): Promise<void> {
  await db
    .collection("payments")
    .doc(paymentId)
    .update({
      status,
      ...metadata,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}

/**
 * Get payment by ID (server-side)
 */
export async function getPaymentAdmin(paymentId: string): Promise<any | null> {
  const doc = await db.collection("payments").doc(paymentId).get();

  if (!doc.exists) {
    return null;
  }

  return {
    id: doc.id,
    ...doc.data(),
  };
}
