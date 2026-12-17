import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createPaymentRecordAdmin } from "@/services/payment-admin.service";
import { getPlanById } from "@/lib/pricing-plans";

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { planId, userId, userEmail, userName } = body;

    console.log("[Payment] Creating order for:", { planId, userId, userEmail });

    // Validate inputs
    if (!planId || !userId) {
      return NextResponse.json(
        { error: "planId and userId are required" },
        { status: 400 }
      );
    }

    // Get plan details
    const plan = getPlanById(planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid plan ID" },
        { status: 400 }
      );
    }

    // Amount in paise (Razorpay requires smallest currency unit)
    const amountInPaise = plan.price.inr * 100;

    // Generate short receipt ID (max 40 chars)
    // Format: rcpt_TIMESTAMP_RANDOM (under 40 chars)
    const timestamp = Date.now().toString().slice(-8); // Last 8 digits
    const random = Math.random().toString(36).substring(2, 8); // 6 random chars
    const receipt = `rcpt_${timestamp}_${random}`; // ~20 chars

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: receipt,
      notes: {
        userId,
        planId,
        credits: plan.credits.toString(),
        userEmail: userEmail || "",
        userName: userName || "",
      },
    });

    console.log("[Payment] Razorpay order created:", razorpayOrder.id);

    // Create payment record in Firestore using Admin SDK
    const paymentId = await createPaymentRecordAdmin(
      userId,
      planId,
      plan.credits,
      plan.price.inr,
      razorpayOrder.id
    );

    console.log("[Payment] Payment record created:", paymentId);

    return NextResponse.json({
      success: true,
      orderId: razorpayOrder.id,
      amount: plan.price.inr,
      currency: "INR",
      planName: plan.name,
      credits: plan.credits,
      paymentId,
    });
  } catch (error: any) {
    console.error("[Payment] Error creating order:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create payment order",
      },
      { status: 500 }
    );
  }
}
