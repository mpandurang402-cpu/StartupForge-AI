import { NextResponse } from "next/server";
import crypto from "crypto";
import { updatePaymentStatusAdmin } from "@/services/payment-admin.service";
import { addCreditsAdmin } from "@/services/credit-admin.service";
import { getPlanById } from "@/lib/pricing-plans";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId,
      userId,
      planId,
    } = body;

    console.log("[Payment] Verifying payment:", {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });

    // Validate inputs
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !paymentId ||
      !userId ||
      !planId
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET!;
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isSignatureValid = generatedSignature === razorpay_signature;

    if (!isSignatureValid) {
      console.error("[Payment] Invalid signature");
      
      // Update payment status as failed
      await updatePaymentStatusAdmin(paymentId, "failed", {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        failureReason: "Invalid signature",
      });

      return NextResponse.json(
        { success: false, error: "Payment verification failed" },
        { status: 400 }
      );
    }

    console.log("[Payment] Signature verified successfully");

    // Get plan details
    const plan = getPlanById(planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid plan ID" },
        { status: 400 }
      );
    }

    // Update payment status as completed
    await updatePaymentStatusAdmin(paymentId, "completed", {
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      completedAt: new Date().toISOString(),
    });

    console.log("[Payment] Payment status updated to completed");

    // Add credits to user account
    const creditResult = await addCreditsAdmin(
      userId,
      plan.credits,
      "purchase",
      `Purchased ${plan.name} - ${plan.credits} credits`,
      {
        planId,
        planName: plan.name,
        amount: plan.price.inr,
        currency: "INR",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      }
    );

    console.log(
      `[Payment] Credits added successfully. New balance: ${creditResult.newBalance}`
    );

    return NextResponse.json({
      success: true,
      message: "Payment verified and credits added successfully",
      creditsAdded: plan.credits,
      newBalance: creditResult.newBalance,
      transactionId: creditResult.transactionId,
    });
  } catch (error: any) {
    console.error("[Payment] Error verifying payment:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Payment verification failed",
      },
      { status: 500 }
    );
  }
}
