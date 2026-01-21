"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useAllReviews, useToggleReviewPublish } from "@/hooks/useReviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Star,
  Search,
  Filter,
  Loader2,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Calendar,
  TrendingUp,
  Sparkles,
  Quote,
  BarChart3,
  ThumbsUp,
} from "lucide-react";
import { redirect } from "next/navigation";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 }
  }
};

export default function ReviewsPage() {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");

  const { data: reviews = [], isLoading: reviewsLoading } = useAllReviews();
  const toggleReviewMutation = useToggleReviewPublish();

  // Filter reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch = review.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && review.is_published) ||
        (statusFilter === "hidden" && !review.is_published);
      const matchesRating =
        ratingFilter === "all" || review.rating === parseInt(ratingFilter);
      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [reviews, searchQuery, statusFilter, ratingFilter]);

  // Stats
  const stats = useMemo(() => {
    const total = reviews.length;
    const published = reviews.filter(r => r.is_published).length;
    const hidden = reviews.filter(r => !r.is_published).length;
    const avgRating = total > 0 
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1) 
      : "0.0";
    const fiveStars = reviews.filter(r => r.rating === 5).length;
    
    return { total, published, hidden, avgRating, fiveStars };
  }, [reviews]);

  const toggleReviewPublish = async (reviewId: string, isPublished: boolean) => {
    try {
      await toggleReviewMutation.mutateAsync({ reviewId, isPublished });
      toast.success(isPublished ? "Review hidden" : "Review published");
    } catch (error) {
      toast.error("Failed to update review");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center min-h-[60vh]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring" }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          <div className="relative p-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </motion.div>
      </div>
    );
  }

  // Redirect non-admins
  if (!isAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10">
                <Star className="w-6 h-6 text-amber-500" />
              </div>
              Reviews
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and moderate customer reviews
            </p>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6"
        >
          <motion.div variants={itemVariants}>
            <Card className="relative overflow-hidden border-border/50 hover:border-amber-500/30 transition-all group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/5 opacity-50 group-hover:opacity-70 transition-opacity" />
              <CardContent className="relative p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl sm:text-3xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total Reviews</p>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="p-2 sm:p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 shadow-lg"
                  >
                    <Star className="w-5 h-5 text-amber-500" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-border/50 hover:border-primary/30 transition-all group">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl sm:text-3xl font-bold">{stats.avgRating}</p>
                    <p className="text-xs text-muted-foreground">Avg Rating</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          star <= Math.round(parseFloat(stats.avgRating))
                            ? "text-amber-400 fill-amber-400"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-border/50 hover:border-emerald-500/30 transition-all group">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl sm:text-3xl font-bold">{stats.published}</p>
                    <p className="text-xs text-muted-foreground">Published</p>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 group-hover:scale-110 transition-transform">
                    <Eye className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-border/50 hover:border-muted-foreground/30 transition-all group">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl sm:text-3xl font-bold">{stats.hidden}</p>
                    <p className="text-xs text-muted-foreground">Hidden</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50 group-hover:scale-110 transition-transform">
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-border/50 hover:border-amber-500/30 transition-all group">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl sm:text-3xl font-bold">{stats.fiveStars}</p>
                    <p className="text-xs text-muted-foreground">5-Star</p>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-500/10 group-hover:scale-110 transition-transform">
                    <ThumbsUp className="w-5 h-5 text-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-muted/30 border-border/50 focus:border-primary/50"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-11 bg-muted/30 border-border/50">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="hidden">Hidden</SelectItem>
            </SelectContent>
          </Select>
          <Select value={ratingFilter} onValueChange={setRatingFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-11 bg-muted/30 border-border/50">
              <Star className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4 Stars</SelectItem>
              <SelectItem value="3">3 Stars</SelectItem>
              <SelectItem value="2">2 Stars</SelectItem>
              <SelectItem value="1">1 Star</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Reviews List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-border/50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
              <CardTitle className="flex items-center gap-2">
                <Quote className="w-5 h-5 text-primary" />
                Customer Reviews
              </CardTitle>
              <CardDescription>
                {filteredReviews.length} review{filteredReviews.length !== 1 ? "s" : ""} found
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {reviewsLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="text-center py-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring" }}
                    className="inline-flex p-4 rounded-2xl bg-muted/50 mb-4"
                  >
                    <Star className="w-10 h-10 text-muted-foreground/40" />
                  </motion.div>
                  <p className="text-muted-foreground">No reviews found</p>
                </div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  {filteredReviews.map((review) => (
                    <motion.div
                      key={review.id}
                      variants={itemVariants}
                      className="relative p-4 sm:p-5 rounded-xl border border-border/50 hover:border-primary/30 transition-all group bg-gradient-to-br from-transparent to-muted/20"
                    >
                      {/* Decorative quote */}
                      <Quote className="absolute top-4 right-4 w-8 h-8 text-muted-foreground/10" />
                      
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {/* Rating & Status */}
                          <div className="flex items-center gap-3 mb-3 flex-wrap">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${
                                    i < review.rating
                                      ? "fill-amber-400 text-amber-400 drop-shadow-sm"
                                      : "text-muted-foreground/20"
                                  }`}
                                />
                              ))}
                            </div>
                            <Badge
                              variant="outline"
                              className={
                                review.is_published
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                  : "bg-muted text-muted-foreground border-muted-foreground/20"
                              }
                            >
                              {review.is_published ? (
                                <>
                                  <Eye className="w-3 h-3 mr-1" /> Published
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3 mr-1" /> Hidden
                                </>
                              )}
                            </Badge>
                          </div>
                          
                          {/* Content */}
                          <p className="text-foreground leading-relaxed mb-4">
                            &ldquo;{review.content}&rdquo;
                          </p>
                          
                          {/* Date */}
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(review.created_at).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                        
                        {/* Action Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleReviewPublish(review.id, review.is_published)}
                          disabled={toggleReviewMutation.isPending}
                          className={`shrink-0 gap-2 transition-colors ${
                            review.is_published 
                              ? "hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30" 
                              : "hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30"
                          }`}
                        >
                          {review.is_published ? (
                            <>
                              <EyeOff className="w-4 h-4" />
                              Hide
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              Publish
                            </>
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
