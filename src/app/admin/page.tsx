"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Loader2 } from "lucide-react";

// Redirect old admin route to dashboard
export default function AdminPage() {
  const router = useRouter();
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isLoading && isInitialized) {
      if (isAdmin) {
        router.replace("/dashboard");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [isLoading, isInitialized, isAdmin, router]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
