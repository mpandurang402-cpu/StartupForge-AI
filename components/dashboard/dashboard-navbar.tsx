"use client";

import { Bell, Search, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CreditDisplay } from "@/components/dashboard/credit-display";
import { BrandMark } from "@/components/brand/brand-mark";

export function DashboardNavbar() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Logged out successfully");
      router.push("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  // Get user initials
  const getInitials = () => {
    if (!user) return "U";
    if (user.displayName) {
      const names = user.displayName.split(" ");
      return names.map(n => n[0]).join("").toUpperCase().slice(0, 2);
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="flex h-16 items-center px-4 sm:px-6 gap-4">
        <Link href="/dashboard" className="group flex items-center gap-2.5 rounded-lg" aria-label="StartupForge AI — dashboard">
          <BrandMark className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
          <span className="font-semibold tracking-tight text-[17px] hidden sm:inline-block">StartupForge <span className="text-muted-foreground font-medium">AI</span></span>
        </Link>
        
        <div className="flex-1 flex items-center justify-center max-w-xl mx-auto">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              aria-label="Search projects"
              className="pl-10 h-10 rounded-full bg-card/80 border-border shadow-none transition-shadow focus-visible:bg-card focus-visible:ring-[3px]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CreditDisplay />
          
          <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-ember ring-2 ring-background"></span>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 ring-offset-background transition hover:ring-2 hover:ring-primary/30 hover:ring-offset-2" aria-label="Account menu">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.photoURL || "/placeholder-user.jpg"} alt={user?.displayName || "User"} />
                  <AvatarFallback className="bg-gradient-to-br from-emerald-700 to-teal-600 text-white text-sm font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-60 rounded-xl p-1.5 shadow-xl" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.displayName || "User"}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Billing</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600 focus:text-red-700 focus:bg-red-50" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
