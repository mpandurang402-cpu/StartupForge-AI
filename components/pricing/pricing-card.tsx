"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  loadRazorpayScript,
  createPaymentRecord,
} from "@/services/payment.service";
import type { PricingPlan } from "@/lib/pricing-plans";

interface PricingCardProps {
  plan: PricingPlan;
  onPaymentSuccess?: () => void;
}

export function PricingCard({ plan, onPaymentSuccess }: PricingCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    if (!user) {
      toast.error("Please sign in to purchase credits");
      router.push("/sign-in");
      return;
    }

    setIsProcessing(true);

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay. Please try again.");
      }

      // Create order on backend
      const orderResponse = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          userId: user.uid,
          userEmail: user.email,
          userName: user.displayName,
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.error || "Failed to create order");
      }

      console.log("[Payment] Order created:", orderData);

      // Initialize Razorpay payment
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount * 100, // Amount in paise
        currency: orderData.currency,
        name: "StartupForge AI",
        description: `${plan.name} - ${plan.credits} Credits`,
        order_id: orderData.orderId,
        prefill: {
          name: user.displayName || "",
          email: user.email || "",
        },
        theme: {
          color: "#10b981", // Emerald color
        },
        handler: async function (response: any) {
          console.log("[Payment] Payment successful:", response);

          try {
            // Verify payment on backend
            const verifyResponse = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                paymentId: orderData.paymentId,
                userId: user.uid,
                planId: plan.id,
              }),
            });

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              toast.success(
                `Payment successful! ${plan.credits} credits added to your account.`
              );
              onPaymentSuccess?.();
              
              // Refresh the page to update credit display
              setTimeout(() => {
                window.location.reload();
              }, 1500);
            } else {
              throw new Error(verifyData.error || "Payment verification failed");
            }
          } catch (error: any) {
            console.error("[Payment] Verification error:", error);
            toast.error(error.message || "Payment verification failed");
          }
        },
        modal: {
          ondismiss: function () {
            console.log("[Payment] Payment cancelled by user");
            setIsProcessing(false);
            toast.info("Payment cancelled");
          },
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error("[Payment] Error:", error);
      toast.error(error.message || "Failed to initiate payment");
      setIsProcessing(false);
    }
  };

  const perCreditCost = (plan.price.inr / plan.credits).toFixed(2);

  return (
    <div
      className={`relative p-8 rounded-3xl border ${
        plan.popular
          ? "border-primary bg-gradient-to-b from-accent/70 to-card shadow-[0_34px_70px_-36px_rgba(4,120,87,0.6)]"
          : "border-border bg-card"
      } transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-36px_rgba(4,120,87,0.5)]`}
    >
      {plan.badge && (
        <Badge
          variant={plan.popular ? "default" : "secondary"}
          className={`absolute -top-3 left-1/2 -translate-x-1/2 ${
            plan.popular
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground"
          }`}
        >
          {plan.badge}
        </Badge>
      )}

      {/* Plan Header */}
      <div className="mb-6">
        <h3 className="font-display text-3xl mb-2">{plan.name}</h3>
        <p className="text-sm text-muted-foreground">
          {plan.description}
        </p>
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-5xl text-foreground">
            {plan.price.displayPrice}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {plan.credits} Credits
          </span>
          <span className="text-xs text-muted-foreground">
            (₹{perCreditCost}/credit)
          </span>
        </div>
      </div>

      {/* Features */}
      <ul className="space-y-3 mb-8">
        {plan.features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <span className="text-sm text-muted-foreground">
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      <Button
        onClick={handlePurchase}
        disabled={isProcessing}
        className={`w-full ${
          plan.popular
            ? "press rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_12px_26px_-12px_rgba(4,120,87,0.85)]"
            : "press rounded-full bg-foreground text-background hover:bg-foreground/90"
        }`}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          "Purchase Now"
        )}
      </Button>

      <p className="mt-4 text-xs text-center text-muted-foreground">
        Secure payment via Razorpay
      </p>
    </div>
  );
}
