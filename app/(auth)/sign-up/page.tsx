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

export default function SignUpPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password, fullName);
      toast.success("Account created successfully!");
      // Don't manually push to dashboard - let RedirectIfAuthenticated handle it
      // router.push("/dashboard");
    } catch (error: any) {
      console.error("Sign up error:", error);
      
      // Handle Firebase error codes
      const errorCode = error.code;
      if (errorCode === "auth/email-already-in-use") {
        toast.error("This email is already registered");
      } else if (errorCode === "auth/invalid-email") {
        toast.error("Invalid email address");
      } else if (errorCode === "auth/weak-password") {
        toast.error("Password is too weak. Use at least 6 characters");
      } else if (errorCode === "auth/operation-not-allowed") {
        toast.error("Email/password accounts are not enabled");
      } else {
        toast.error("Failed to create account. Please try again");
      }
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Account created successfully!");
      // Don't manually push to dashboard - let RedirectIfAuthenticated handle it
      // router.push("/dashboard");
    } catch (error: any) {
      console.error("Google sign up error:", error);
      
      if (error.code === "auth/popup-closed-by-user") {
        toast.error("Sign up cancelled");
      } else if (error.code === "auth/popup-blocked") {
        toast.error("Popup blocked. Please enable popups for this site");
      } else {
        toast.error("Failed to sign up with Google. Please try again");
      }
      setIsLoading(false);
    }
  };

  return (
    <RedirectIfAuthenticated>
      <AuthShell
        title="Create your account"
        description="Start building your startup with AI assistance"
        footer={
          <p>
            Already have an account?{" "}
            <Link href="/sign-in" className="font-medium text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        }
      >
        <form onSubmit={handleEmailSignUp} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              type={"text"}
              autoComplete="name"
              placeholder="John Doe"
              className="h-12 bg-card"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type={"email"}
              autoComplete="email"
              placeholder="name@company.com"
              className="h-12 bg-card"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a strong password"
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
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm your password"
                className="h-12 bg-card pr-12"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                Creating account...
              </>
            ) : (
              "Create Account"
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
            onClick={handleGoogleSignUp}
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
