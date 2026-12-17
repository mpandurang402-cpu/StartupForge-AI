"use client";

import { useState } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

const plans = [
  {
    id: "starter",
    name: "Starter Pack",
    description: "Perfect for trying out",
    price: { inr: 499, display: "₹499" },
    credits: 50,
    features: [
      "50 credits (~5 projects)",
      "Full multi-agent analysis",
      "Market research & PRD",
      "Architecture & database design",
      "Email support",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    id: "professional",
    name: "Professional",
    description: "For serious builders",
    price: { inr: 3999, display: "₹3,999" },
    credits: 500,
    features: [
      "500 credits (~50 projects)",
      "Everything in Starter",
      "Priority support",
      "Save 20% per credit",
      "No expiry on credits",
    ],
    cta: "Most Popular",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For startups & agencies",
    price: { inr: 12999, display: "₹12,999" },
    credits: 2000,
    features: [
      "2000 credits (~200 projects)",
      "Everything in Professional",
      "Dedicated support",
      "Custom integrations",
      "Save 35% per credit",
    ],
    cta: "Best Value",
    popular: false,
  },
];

export function PricingSection() {
  const { user } = useAuth();

  return (
    <section id="pricing" className="relative py-32 lg:py-40 border-t border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase block mb-6">
            Pricing
          </span>
          <h2 className="font-display text-5xl md:text-6xl lg:text-7xl tracking-tight text-foreground mb-6">
            Simple, transparent
            <br />
            <span className="text-stroke">credit-based pricing</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl">
            Start free with 50 credits. Buy more credits as you need them - no subscriptions, no commitments.
          </p>
        </div>

        {/* New User Bonus */}
        <div className="mb-12 p-6 rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            <div>
              <h3 className="font-semibold text-emerald-900 dark:text-emerald-100">
                🎉 New User Bonus: Get 50 Free Credits
              </h3>
              <p className="text-sm text-emerald-700 dark:text-emerald-300">
                Sign up today and receive 50 credits to generate 5 complete startup blueprints absolutely free!
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, idx) => (
            <div
              key={plan.name}
              className={`relative p-8 lg:p-10 border rounded-3xl transition-all duration-300 hover:-translate-y-1 ${
                plan.popular ? "border-primary bg-gradient-to-b from-accent/70 to-card shadow-[0_34px_70px_-36px_rgba(4,120,87,0.65)] md:scale-[1.03]" : "bg-card hover:border-primary/30 hover:shadow-[0_28px_60px_-40px_rgba(4,120,87,0.45)]"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-primary text-primary-foreground text-xs font-mono uppercase tracking-widest rounded-full">
                  Most Popular
                </span>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <h3 className="font-display text-2xl text-foreground mb-2">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-display text-5xl text-foreground">
                    {plan.price.display}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="font-medium text-primary">{plan.credits} Credits</span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={user ? "/dashboard/credits" : "/sign-up"}
                className={`w-full py-3.5 flex items-center justify-center gap-2 text-sm font-medium transition-all group rounded-full press ${
                  plan.popular
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_12px_26px_-12px_rgba(4,120,87,0.85)]"
                    : "border border-foreground/20 bg-card text-foreground hover:border-primary/50 hover:bg-accent"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>

        {/* Bottom Note */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            All packages include AI agents, market research, PRD generation, and technical architecture
          </p>
          <p className="text-xs text-muted-foreground">
            Secure payments powered by Razorpay • Credits never expire • Instant activation
          </p>
        </div>
      </div>
    </section>
  );
}
