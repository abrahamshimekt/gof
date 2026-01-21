"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useUserOrders, useAllOrders } from "@/hooks/useOrders";
import { useUserReviews, useAllReviews } from "@/hooks/useReviews";
import { useAllClients } from "@/hooks/useProfile";
import { useAllPosts } from "@/hooks/useBlogPosts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Star,
  Plus,
  TrendingUp,
  Activity,
  Users,
  FileText,
  ArrowRight,
  Calendar,
  Sparkles,
  Eye,
  BarChart3,
  Zap,
} from "lucide-react";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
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

const statusConfig = {
  pending: { label: "Pending", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  in_progress: { label: "In Progress", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  completed: { label: "Completed", color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  cancelled: { label: "Cancelled", color: "bg-red-500/10 text-red-600 border-red-500/20" },
};

// Stat Card Component with rich styling
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  gradient,
  iconColor,
  trend,
  delay = 0
}: { 
  title: string; 
  value: number | string; 
  icon: React.ElementType; 
  gradient: string;
  iconColor: string;
  trend?: string;
  delay?: number;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="relative overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 group hover:shadow-xl hover:shadow-primary/5">
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-50 group-hover:opacity-70 transition-opacity`} />
        
        {/* Decorative circle */}
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-white/5 to-white/0 rounded-full" />
        
        <CardContent className="relative p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">{value}</p>
              <p className="text-sm text-muted-foreground font-medium">{title}</p>
              {trend && (
                <p className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> {trend}
                </p>
              )}
            </div>
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}
            >
              <Icon className={`w-6 h-6 ${iconColor}`} />
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Client Dashboard Component
function ClientDashboard() {
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);

  const { data: orders = [], isLoading: ordersLoading } = useUserOrders();
  const { data: reviews = {} } = useUserReviews();

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || "User";
  const firstName = displayName.split(" ")[0];

  // Calculate stats
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pending = orders.filter(o => o.status === "pending").length;
    const inProgress = orders.filter(o => o.status === "in_progress").length;
    const completed = orders.filter(o => o.status === "completed").length;
    const cancelled = orders.filter(o => o.status === "cancelled").length;
    const reviewCount = Object.keys(reviews).length;
    
    return { totalOrders, pending, inProgress, completed, cancelled, reviewCount };
  }, [orders, reviews]);

  // Get monthly order data for chart
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const data = months.map((month, index) => {
      const count = orders.filter(o => {
        const orderMonth = new Date(o.created_at).getMonth();
        return orderMonth === index;
      }).length;
      return { month, count, isCurrentMonth: index === currentMonth };
    });
    return data.slice(0, currentMonth + 1);
  }, [orders]);

  const maxMonthlyCount = Math.max(...monthlyData.map(d => d.count), 1);

  // Get recent orders (last 3)
  const recentOrders = orders.slice(0, 3);

  // Get time-based greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  if (ordersLoading) {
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
        <p className="text-muted-foreground text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {greeting}, <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">{firstName}</span>
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Here&apos;s what&apos;s happening with your projects
          </p>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8"
      >
        <StatCard 
          title="Total Orders" 
          value={stats.totalOrders} 
          icon={Package} 
          gradient="from-primary/20 to-primary/5"
          iconColor="text-primary"
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={Clock} 
          gradient="from-amber-500/20 to-orange-500/5"
          iconColor="text-amber-500"
        />
        <StatCard 
          title="In Progress" 
          value={stats.inProgress} 
          icon={Activity} 
          gradient="from-blue-500/20 to-cyan-500/5"
          iconColor="text-blue-500"
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={CheckCircle} 
          gradient="from-emerald-500/20 to-green-500/5"
          iconColor="text-emerald-500"
        />
      </motion.div>

      {/* Recent Orders & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-8">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full border-border/50 overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow">
            <CardHeader className="pb-3 bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Recent Orders
                </CardTitle>
                <Link href="/dashboard/orders">
                  <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-primary">
                    View all <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {recentOrders.length === 0 ? (
                <div className="text-center py-10">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="inline-flex p-4 rounded-2xl bg-muted/50 mb-4"
                  >
                    <Package className="w-10 h-10 text-muted-foreground/40" />
                  </motion.div>
                  <p className="text-muted-foreground mb-4">No orders yet</p>
                  <Link href="/dashboard/orders">
                    <Button size="sm" className="gap-2 shadow-lg shadow-primary/20">
                      <Plus className="w-4 h-4" />
                      Create Your First Order
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentOrders.map((order, index) => {
                    const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30 hover:border-primary/30 hover:bg-muted/50 transition-all group"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-foreground truncate group-hover:text-primary transition-colors">
                            {order.service_type.charAt(0).toUpperCase() + order.service_type.slice(1)} Project
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            {new Date(order.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric"
                            })}
                          </p>
                        </div>
                        <Badge variant="outline" className={`${status.color} text-xs`}>
                          {status.label}
                        </Badge>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Order Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card className="h-full border-border/50 overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow">
            <CardHeader className="pb-2 bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Order Activity
                </CardTitle>
                <div className="flex items-center gap-1 text-sm text-muted-foreground bg-muted/50 px-2 py-1 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="font-medium">{stats.totalOrders}</span>
                  <span className="text-xs">this year</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {/* Bar Chart */}
              <div className="h-44 flex items-end gap-1.5 sm:gap-2 mt-4">
                {monthlyData.length > 0 ? (
                  monthlyData.map((data, index) => (
                    <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full relative flex justify-center">
                        {data.count > 0 && (
                          <span className="absolute -top-5 text-xs font-medium text-foreground">
                            {data.count}
                          </span>
                        )}
                        <motion.div
                          className={`w-full max-w-[36px] rounded-t-lg ${
                            data.isCurrentMonth 
                              ? 'bg-gradient-to-t from-primary to-primary/70 shadow-lg shadow-primary/25' 
                              : 'bg-gradient-to-t from-primary/50 to-primary/30'
                          }`}
                          initial={{ height: 0 }}
                          animate={{ height: `${(data.count / maxMonthlyCount) * 100}%` }}
                          transition={{ delay: 0.5 + index * 0.05, duration: 0.5, type: "spring" }}
                          style={{ minHeight: data.count > 0 ? '12px' : '4px' }}
                        />
                      </div>
                      <span className="text-[10px] sm:text-xs text-muted-foreground font-medium">{data.month}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground">
                    <p>No order data yet</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-6 mt-6 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-gradient-to-t from-primary to-primary/70 shadow-sm" />
                  <span className="text-muted-foreground">This month</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-gradient-to-t from-primary/50 to-primary/30" />
                  <span className="text-muted-foreground">Previous</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Stats Row */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {/* Cancelled */}
        <Card className="border-border/50 overflow-hidden group hover:shadow-lg hover:shadow-red-500/5 transition-all">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div 
                  whileHover={{ scale: 1.1 }}
                  className="p-3 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-500/10 shadow-lg shadow-red-500/10"
                >
                  <XCircle className="w-6 h-6 text-red-500" />
                </motion.div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats.cancelled}</p>
                  <p className="text-sm text-muted-foreground">Cancelled</p>
                </div>
              </div>
              {stats.totalOrders > 0 && (
                <div className="text-right">
                  <p className="text-2xl font-bold text-foreground">
                    {Math.round((stats.cancelled / stats.totalOrders) * 100)}%
                  </p>
                  <p className="text-xs text-muted-foreground">Cancel rate</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <Card className="border-border/50 overflow-hidden group hover:shadow-lg hover:shadow-amber-500/5 transition-all">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div 
                  whileHover={{ scale: 1.1 }}
                  className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 shadow-lg shadow-amber-500/10"
                >
                  <Star className="w-6 h-6 text-amber-500" />
                </motion.div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats.reviewCount}</p>
                  <p className="text-sm text-muted-foreground">Reviews Given</p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="w-5 h-5 text-amber-400 fill-amber-400 drop-shadow-sm"
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// Admin Dashboard Component
function AdminDashboard() {
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);

  const { data: orders = [], isLoading: ordersLoading } = useAllOrders();
  const { data: reviews = [], isLoading: reviewsLoading } = useAllReviews();
  const { data: clients = [], isLoading: clientsLoading } = useAllClients();
  const { data: posts = [], isLoading: postsLoading } = useAllPosts();

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || "Admin";
  const firstName = displayName.split(" ")[0];

  const isLoading = ordersLoading || reviewsLoading || clientsLoading || postsLoading;

  // Calculate stats
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pending = orders.filter(o => o.status === "pending").length;
    const inProgress = orders.filter(o => o.status === "in_progress").length;
    const completed = orders.filter(o => o.status === "completed").length;
    const totalClients = clients.length;
    const totalPosts = posts.length;
    const publishedPosts = posts.filter(p => p.is_published).length;
    const totalReviews = reviews.length;
    const publishedReviews = reviews.filter(r => r.is_published).length;
    
    return { 
      totalOrders, 
      pending, 
      inProgress, 
      completed, 
      totalClients, 
      totalPosts,
      publishedPosts,
      totalReviews,
      publishedReviews,
    };
  }, [orders, clients, posts, reviews]);

  // Get recent orders
  const recentOrders = orders.slice(0, 5);

  // Get time-based greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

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
        <p className="text-muted-foreground text-sm">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2 flex-wrap">
            {greeting}, 
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">{firstName}</span>
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 gap-1">
              <Zap className="w-3 h-3" /> Admin
            </Badge>
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Platform overview and analytics
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/clients">
            <Button variant="outline" className="gap-2 shadow-sm hover:shadow-md transition-shadow">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Manage</span> Clients
            </Button>
          </Link>
          <Link href="/dashboard/blogs/new">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              New Post
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6"
      >
        <StatCard 
          title="Total Orders" 
          value={stats.totalOrders} 
          icon={Package} 
          gradient="from-primary/20 to-primary/5"
          iconColor="text-primary"
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={Clock} 
          gradient="from-amber-500/20 to-orange-500/5"
          iconColor="text-amber-500"
        />
        <StatCard 
          title="Clients" 
          value={stats.totalClients} 
          icon={Users} 
          gradient="from-blue-500/20 to-cyan-500/5"
          iconColor="text-blue-500"
        />
        <StatCard 
          title="Blog Posts" 
          value={stats.totalPosts} 
          icon={FileText} 
          gradient="from-purple-500/20 to-pink-500/5"
          iconColor="text-purple-500"
        />
      </motion.div>

      {/* Secondary Stats */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8"
      >
        <motion.div variants={itemVariants}>
          <Card className="border-border/50 hover:border-primary/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.inProgress}</p>
                  <p className="text-xs text-muted-foreground">In Progress</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-500/10 group-hover:scale-110 transition-transform">
                  <Activity className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 hover:border-primary/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.completed}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
                <div className="p-2 rounded-lg bg-emerald-500/10 group-hover:scale-110 transition-transform">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 hover:border-primary/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.publishedPosts}</p>
                  <p className="text-xs text-muted-foreground">Published</p>
                </div>
                <div className="p-2 rounded-lg bg-purple-500/10 group-hover:scale-110 transition-transform">
                  <Eye className="w-5 h-5 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 hover:border-primary/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalReviews}</p>
                  <p className="text-xs text-muted-foreground">Reviews</p>
                </div>
                <div className="p-2 rounded-lg bg-amber-500/10 group-hover:scale-110 transition-transform">
                  <Star className="w-5 h-5 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Recent Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="border-border/50 overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow">
          <CardHeader className="pb-3 bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Recent Orders
              </CardTitle>
              <Link href="/dashboard/orders">
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-primary">
                  View all <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {recentOrders.length === 0 ? (
              <div className="text-center py-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="inline-flex p-4 rounded-2xl bg-muted/50 mb-4"
                >
                  <Package className="w-10 h-10 text-muted-foreground/40" />
                </motion.div>
                <p className="text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50 bg-muted/20">
                      <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Client</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Service</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order, index) => {
                      const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
                      return (
                        <motion.tr 
                          key={order.id} 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="border-b border-border/30 hover:bg-muted/30 transition-colors group"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">
                                  {order.full_name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">{order.full_name}</p>
                                <p className="text-xs text-muted-foreground hidden sm:block">{order.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline" className="text-xs font-medium">
                              {order.service_type.charAt(0).toUpperCase() + order.service_type.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline" className={`text-xs ${status.color}`}>
                              {status.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric"
                            })}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

// Main Dashboard Page - Role-based routing
export default function DashboardPage() {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center min-h-screen">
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

  return (
    <div className="min-h-screen">
      {isAdmin ? <AdminDashboard /> : <ClientDashboard />}
    </div>
  );
}
