"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useUserOrders } from "@/hooks/useOrders";
import { useUserReviews, useCreateReview } from "@/hooks/useReviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Star,
  Plus,
  Calendar,
  Settings,
} from "lucide-react";

const statusConfig = {
  pending: { label: "Pending", icon: Clock, color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  in_progress: { label: "In Progress", icon: Loader2, color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  completed: { label: "Completed", icon: CheckCircle, color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "bg-red-500/10 text-red-600 border-red-500/20" },
};

const serviceLabels: { [key: string]: string } = {
  website: "Website Development",
  mobile: "Mobile App Development",
  ai: "AI Training",
  data: "Data Entry Services",
};

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const isLoading = useAuthStore((state) => state.isLoading);
  
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState("");

  // TanStack Query hooks
  const { data: orders = [], isLoading: ordersLoading } = useUserOrders();
  const { data: reviews = {} } = useUserReviews();
  const createReviewMutation = useCreateReview();

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || "User";
  const firstName = displayName.split(" ")[0];

  const handleReviewSubmit = async () => {
    if (!reviewOrderId || !reviewContent || reviewRating === 0) {
      toast.error("Please fill in all review fields.");
      return;
    }

    try {
      await createReviewMutation.mutateAsync({
        orderId: reviewOrderId,
        rating: reviewRating,
        content: reviewContent,
      });
      toast.success("Review submitted successfully!");
      setReviewOrderId(null);
      setReviewRating(5);
      setReviewContent("");
    } catch (error) {
      toast.error("Failed to submit review.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center p-8">
          <h1 className="text-3xl font-bold gradient-text mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            Please log in to view your dashboard.
          </p>
          <Link href="/login">
            <Button size="lg" className="w-full">Go to Login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12"
    >
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <motion.h1 
              className="text-4xl md:text-5xl font-bold mb-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              Welcome back, <span className="gradient-text">{firstName}</span>!
            </motion.h1>
            <p className="text-muted-foreground text-lg">
              Manage your projects and reviews from your dashboard.
            </p>
          </div>
          <Link href="/dashboard/settings">
            <Button variant="outline" className="gap-2">
              <Settings className="w-4 h-4" /> Settings
            </Button>
          </Link>
        </div>

        <Separator className="mb-8" />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{orders.length}</p>
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-yellow-500/5 to-yellow-500/10 border-yellow-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-yellow-500/10">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">
                      {orders.filter(o => o.status === "pending" || o.status === "in_progress").length}
                    </p>
                    <p className="text-sm text-muted-foreground">In Progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-emerald-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">
                      {orders.filter(o => o.status === "completed").length}
                    </p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gradient-to-br from-violet-500/5 to-violet-500/10 border-violet-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-violet-500/10">
                    <Star className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{Object.keys(reviews).length}</p>
                    <p className="text-sm text-muted-foreground">Reviews</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Orders Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Orders</h2>
            <Link href="/order">
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> New Order
              </Button>
            </Link>
          </div>

          {ordersLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : orders.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Package className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start your first project with us today!
                </p>
                <Link href="/order">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" /> Order Your First Project
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {orders.map((order, index) => {
                const statusInfo = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
                const hasReviewed = !!reviews[order.id];
                const canReview = order.status === "completed" && !hasReviewed;
                const StatusIcon = statusInfo.icon;

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-lg leading-tight">
                            {serviceLabels[order.service_type] || "Custom Project"}
                          </CardTitle>
                          <Badge variant="outline" className={statusInfo.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusInfo.label}
                          </Badge>
                        </div>
                        <CardDescription className="flex items-center gap-2 text-xs">
                          <Calendar className="w-3 h-3" />
                          {new Date(order.created_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-grow flex flex-col">
                        <p className="text-sm text-muted-foreground line-clamp-3 flex-grow">
                          {order.project_description}
                        </p>
                        <div className="mt-4 flex justify-end">
                          {canReview && (
                            <Dialog
                              open={reviewOrderId === order.id}
                              onOpenChange={(open) => {
                                if (!open) {
                                  setReviewOrderId(null);
                                  setReviewRating(5);
                                  setReviewContent("");
                                }
                              }}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setReviewOrderId(order.id)}
                                  className="gap-2"
                                >
                                  <Star className="w-4 h-4" /> Leave Review
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Share Your Experience</DialogTitle>
                                  <DialogDescription>
                                    Your feedback helps us improve and helps others make decisions.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-6 py-4">
                                  <div className="flex items-center justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        className="focus:outline-none transition-transform hover:scale-110"
                                      >
                                        <Star
                                          className={`w-10 h-10 transition-colors ${
                                            star <= reviewRating
                                              ? "text-yellow-400 fill-yellow-400"
                                              : "text-muted-foreground/30"
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                  <Textarea
                                    placeholder="Tell us about your experience working with us..."
                                    value={reviewContent}
                                    onChange={(e) => setReviewContent(e.target.value)}
                                    rows={4}
                                    className="resize-none"
                                  />
                                  <Button
                                    onClick={handleReviewSubmit}
                                    disabled={createReviewMutation.isPending}
                                    className="w-full"
                                  >
                                    {createReviewMutation.isPending ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Submitting...
                                      </>
                                    ) : (
                                      "Submit Review"
                                    )}
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                          {hasReviewed && (
                            <Badge variant="outline" className="text-emerald-600 border-emerald-500/30">
                              <CheckCircle className="w-3 h-3 mr-1" /> Reviewed
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
