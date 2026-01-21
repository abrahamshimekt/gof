"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Loader2 } from "lucide-react";

// Redirect old admin layout to dashboard
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!isLoading && isInitialized) {
      // If not logged in, redirect to login
      if (!user) {
        router.replace("/login");
        return;
      }
      // If logged in but not admin, redirect to dashboard
      if (!isAdmin) {
        router.replace("/dashboard");
        return;
      }
      // If admin, redirect to dashboard (admin will see admin view)
      router.replace("/dashboard");
    }
  }, [isLoading, isInitialized, isAdmin, user, router]);

  // Show loading while redirecting
  return (
    <div className="flex justify-center items-center min-h-screen bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
