"use client";

import { useEffect, useState } from "react";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { PricingCard } from "@/components/pricing/pricing-card";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { getUserCredits } from "@/services/credit.service";
import { PRICING_PLANS } from "@/lib/pricing-plans";
import { Coins, Zap, Shield, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CreditsPage() {
  const { user } = useAuth();
  const [credits, setCredits] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadCredits();
    }
  }, [user]);

  const loadCredits = async () => {
    if (!user) return;

    try {
      const userCredits = await getUserCredits(user.uid);
      setCredits(userCredits);
    } catch (error) {
      console.error("Error loading credits:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <DashboardNavbar />
        
        <main className="max-w-7xl mx-auto px-6 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
              <Coins className="w-4 h-4" />
              <span>Purchase Credits</span>
            </div>
            
            <h1 className="font-display text-5xl md:text-6xl font-normal tracking-tight mb-4">
              Choose Your Credit Package
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              Get credits to generate AI-powered startup blueprints. More credits = better value!
            </p>

            {/* Current Balance */}
            {isLoading ? (
              <Skeleton className="h-16 w-64 mx-auto" />
            ) : (
              <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-card border shadow-[0_18px_40px_-30px_rgba(4,120,87,0.55)]">
                <Coins className="w-6 h-6 text-primary" />
                <div className="text-left">
                  <p className="text-xs text-muted-foreground">Current Balance</p>
                  <p className="text-2xl font-bold">{credits} Credits</p>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {PRICING_PLANS.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                onPaymentSuccess={loadCredits}
              />
            ))}
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="p-6 rounded-2xl bg-card border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
              <Shield className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Secure Payments</h3>
              <p className="text-sm text-muted-foreground">
                Protected by Razorpay with industry-standard encryption
              </p>
            </div>
            
            <div className="p-6 rounded-2xl bg-card border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
              <Zap className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Instant Activation</h3>
              <p className="text-sm text-muted-foreground">
                Credits added immediately after successful payment
              </p>
            </div>
            
            <div className="p-6 rounded-2xl bg-card border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
              <Clock className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">No Expiry</h3>
              <p className="text-sm text-muted-foreground">
                Use your credits anytime - they never expire
              </p>
            </div>
            
            <div className="p-6 rounded-2xl bg-card border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
              <Coins className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">Best Value</h3>
              <p className="text-sm text-muted-foreground">
                Save up to 35% with larger credit packages
              </p>
            </div>
          </div>

          {/* Credit Usage Info */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-accent to-card border border-primary/15">
            <h2 className="text-2xl font-bold mb-4">How Credits Work</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2 text-primary">
                  💡 Full Workflow Generation
                </h3>
                <p className="text-sm text-muted-foreground mb-1">
                  <strong>10 credits</strong> per project
                </p>
                <p className="text-xs text-muted-foreground">
                  Complete AI analysis including market research, PRD, validation, architecture, database design, API design, and development roadmap.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2 text-primary">
                  🔄 Step Regeneration
                </h3>
                <p className="text-sm text-muted-foreground mb-1">
                  <strong>2 credits</strong> per step
                </p>
                <p className="text-xs text-muted-foreground">
                  Regenerate individual sections like research, architecture, or database design without regenerating the entire project.
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-white/50 dark:bg-slate-900/50">
              <p className="text-sm">
                <strong>💰 Example:</strong> With the Professional package (500 credits), you can generate approximately <strong>50 complete projects</strong> or <strong>250 individual step regenerations</strong>.
              </p>
            </div>
          </div>

          {/* FAQ or Additional Info */}
          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>
              Need help? Contact us at{" "}
              <a
                href="mailto:support@startupforge.ai"
                className="text-primary hover:underline"
              >
                support@startupforge.ai
              </a>
            </p>
            <p className="mt-2">All payments are processed securely through Razorpay</p>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
