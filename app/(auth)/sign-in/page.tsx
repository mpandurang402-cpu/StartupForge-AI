"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Chrome, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { RedirectIfAuthenticated } from "@/components/auth/RedirectIfAuthenticated";
import { AuthShell } from "@/components/auth/auth-shell";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signIn, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back!");
      // Don't manually push to dashboard - let RedirectIfAuthenticated handle it
      // router.push("/dashboard");
    } catch (error: any) {
      console.error("Sign in error:", error);
      
      // Handle Firebase error codes
      const errorCode = error.code;
      if (errorCode === "auth/user-not-found" || errorCode === "auth/wrong-password") {
        toast.error("Invalid email or password");
      } else if (errorCode === "auth/invalid-email") {
        toast.error("Invalid email address");
      } else if (errorCode === "auth/user-disabled") {
        toast.error("This account has been disabled");
      } else if (errorCode === "auth/too-many-requests") {
        toast.error("Too many attempts. Please try again later");
      } else if (errorCode === "auth/invalid-credential") {
        toast.error("Invalid email or password");
      } else {
        toast.error("Failed to sign in. Please try again");
      }
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Welcome back!");
      // Don't manually push to dashboard - let RedirectIfAuthenticated handle it
      // router.push("/dashboard");
    } catch (error: any) {
      console.error("Google sign in error:", error);
      
      if (error.code === "auth/popup-closed-by-user") {
        toast.error("Sign in cancelled");
      } else if (error.code === "auth/popup-blocked") {
        toast.error("Popup blocked. Please enable popups for this site");
      } else {
        toast.error("Failed to sign in with Google. Please try again");
      }
      setIsLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
      <AuthShell
        title="Welcome back"
        description="Sign in to your StartupForge AI account"
        footer={
          <p>
            Don't have an account?{" "}
            <Link href="/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
              Create account
            </Link>
          </p>
        }
      >
        <form onSubmit={handleEmailSignIn} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className="h-12 bg-card"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-12 bg-card pr-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button
            type="submit"
            className="press h-12 w-full rounded-full bg-primary text-base font-medium text-primary-foreground shadow-[0_12px_26px_-12px_rgba(4,120,87,0.85)] hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="press h-12 w-full rounded-full bg-card font-medium"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Chrome className="mr-2 h-4 w-4" />
            )}
            Continue with Google
          </Button>
        </form>
      </AuthShell>
    </RedirectIfAuthenticated>
  );
}
