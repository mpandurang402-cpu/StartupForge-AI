import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebase/firebase-config";

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  userId: string;
  planId: string;
  credits: number;
  status: "created" | "processing" | "completed" | "failed";
  razorpayOrderId: string;
  createdAt: Date;
}

export interface PaymentVerification {
  orderId: string;
  paymentId: string;
  signature: string;
}

/**
 * Create payment record in Firestore
 */
export async function createPaymentRecord(
  userId: string,
  planId: string,
  credits: number,
  amount: number,
  razorpayOrderId: string
): Promise<string> {
  const paymentRef = await addDoc(collection(db, "payments"), {
    userId,
    planId,
    credits,
    amount,
    currency: "INR",
    status: "created",
    razorpayOrderId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return paymentRef.id;
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(
  paymentId: string,
  status: "processing" | "completed" | "failed",
  metadata?: Record<string, any>
) {
  const { updateDoc, doc } = await import("firebase/firestore");
  
  await updateDoc(doc(db, "payments", paymentId), {
    status,
    ...metadata,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Load Razorpay script
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    // Check if already loaded
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Format amount for display (INR)
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
