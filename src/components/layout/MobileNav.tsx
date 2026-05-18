"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, User, LogOut, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { logOut } from "@/firebase/auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const onLogout = async () => {
    try {
      await logOut();
      toast.success("Signed out");
      router.replace("/login");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to sign out");
    }
  };
  return (
    <header className="flex items-center justify-between border-b bg-card/50 px-4 py-3 md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UtensilsCrossed className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold">Nifty Kettle</span>
      </Link>
      <div className="flex items-center gap-1">
        <Link
          href="/dashboard"
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-md",
            pathname === "/dashboard" ? "bg-primary/10 text-primary" : "text-muted-foreground"
          )}
        >
          <Home className="h-4 w-4" />
        </Link>
        <Link
          href="/dashboard/profile"
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-md",
            pathname === "/dashboard/profile" ? "bg-primary/10 text-primary" : "text-muted-foreground"
          )}
        >
          <User className="h-4 w-4" />
        </Link>
        <Button variant="ghost" size="icon" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
