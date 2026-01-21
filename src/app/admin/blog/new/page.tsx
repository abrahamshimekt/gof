"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// Redirect to dashboard blogs
export default function AdminNewBlogPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/blogs/new");
  }, [router]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );
}
