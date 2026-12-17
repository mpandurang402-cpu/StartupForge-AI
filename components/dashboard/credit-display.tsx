"use client";

import { useEffect, useState } from "react";
import { Coins, AlertCircle, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getUserCredits } from "@/services/credit.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CreditDisplay() {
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
      setIsLoading(true);
      const userCredits = await getUserCredits(user.uid);
      setCredits(userCredits);
    } catch (error) {
      console.error("Error loading credits:", error);
      setCredits(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh credits when user navigates (optional)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && user) {
        loadCredits();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [user]);

  if (!user || isLoading) {
    return null;
  }

  const isLowCredits = credits !== null && credits < 10;
  const isOutOfCredits = credits !== null && credits === 0;

  return (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div tabIndex={0} className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 cursor-help transition-colors hover:border-primary/40">
              <Coins
                className={`h-4 w-4 ${
                  isOutOfCredits
                    ? "text-red-600"
                    : isLowCredits
                    ? "text-ember"
                    : "text-primary"
                }`}
              />
              <span className="text-sm font-semibold tabular-nums text-foreground">
                {credits !== null ? credits : "—"}
              </span>
              {isLowCredits && (
                <AlertCircle className="h-3.5 w-3.5 text-orange-600" />
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs">
            <div className="space-y-2">
              <p className="font-medium">Credit Balance: {credits}</p>
              {isOutOfCredits ? (
                <p className="text-xs text-red-400">
                  You&apos;re out of credits! Purchase more to continue.
                </p>
              ) : isLowCredits ? (
                <p className="text-xs text-orange-400">
                  Low credit balance. Full workflow generation costs 10 credits.
                </p>
              ) : (
                <div className="text-xs space-y-1">
                  <p>• Full workflow: 10 credits</p>
                  <p>• Single step regeneration: 2 credits</p>
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Link href="/dashboard/credits">
        <Button
          size="sm"
          variant={isLowCredits ? "default" : "outline"}
          className={
            isLowCredits
              ? "rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
              : "rounded-full"
          }
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Buy
        </Button>
      </Link>
    </div>
  );
}
