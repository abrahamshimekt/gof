"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/stores/authStore";
import { useUserOrders, useAllOrders, useUpdateOrderStatus, useCreateOrder } from "@/hooks/useOrders";
import { useUserReviews, useCreateReview } from "@/hooks/useReviews";
import { OrderStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Search,
  Eye,
  Activity,
  Globe,
  Smartphone,
  Brain,
  Database,
  CheckCircle2,
  Sparkles,
  DollarSign,
  Timer,
  ArrowRight,
  Mail,
  Phone,
  User,
  FileText,
} from "lucide-react";

const statusConfig = {
  pending: { 
    label: "Pending", 
    icon: Clock, 
    color: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    gradient: "from-amber-500/20 to-orange-500/10"
  },
  in_progress: { 
    label: "In Progress", 
    icon: Activity, 
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    gradient: "from-blue-500/20 to-cyan-500/10"
  },
  completed: { 
    label: "Completed", 
    icon: CheckCircle, 
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    gradient: "from-emerald-500/20 to-green-500/10"
  },
  cancelled: { 
    label: "Cancelled", 
    icon: XCircle, 
    color: "bg-red-500/10 text-red-600 border-red-500/20",
    gradient: "from-red-500/20 to-rose-500/10"
  },
};

const serviceConfig: { [key: string]: { label: string; icon: any; color: string; gradient: string } } = {
  website: { 
    label: "Website Development", 
    icon: Globe, 
    color: "text-blue-500",
    gradient: "from-blue-500/20 to-indigo-500/10"
  },
  mobile: { 
    label: "Mobile App", 
    icon: Smartphone, 
    color: "text-purple-500",
    gradient: "from-purple-500/20 to-pink-500/10"
  },
  ai: { 
    label: "AI Training", 
    icon: Brain, 
    color: "text-emerald-500",
    gradient: "from-emerald-500/20 to-teal-500/10"
  },
  data: { 
    label: "Data Entry", 
    icon: Database, 
    color: "text-orange-500",
    gradient: "from-orange-500/20 to-amber-500/10"
  },
};

// Order form schema
const orderFormSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  serviceType: z.string().min(1, "Please select a service type"),
  projectDescription: z.string().min(50, "Please provide at least 50 characters"),
  budget: z.string().optional(),
  timeline: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

const services = [
  { value: "website", label: "Website Development", icon: Globe, description: "Custom websites & web apps" },
  { value: "mobile", label: "Mobile App", icon: Smartphone, description: "iOS & Android applications" },
  { value: "ai", label: "AI Training", icon: Brain, description: "Machine learning solutions" },
  { value: "data", label: "Data Entry", icon: Database, description: "Data processing & management" },
];

const budgetRanges = [
  { value: "under-1000", label: "Under $1,000" },
  { value: "1000-5000", label: "$1,000 - $5,000" },
  { value: "5000-10000", label: "$5,000 - $10,000" },
  { value: "10000-25000", label: "$10,000 - $25,000" },
  { value: "above-25000", label: "Above $25,000" },
];

const timelines = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-month", label: "Within 1 month" },
  { value: "1-3-months", label: "1-3 months" },
  { value: "3-6-months", label: "3-6 months" },
  { value: "flexible", label: "Flexible / Not sure" },
];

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

// New Order Dialog Component
function NewOrderDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [step, setStep] = useState(1);
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const createOrderMutation = useCreateOrder();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      serviceType: "",
      projectDescription: "",
      budget: "",
      timeline: "",
    },
  });

  const selectedService = form.watch("serviceType");

  // Pre-fill form with user data
  useEffect(() => {
    if (profile || user) {
      form.setValue("fullName", profile?.full_name || user?.user_metadata?.full_name || "");
      form.setValue("email", profile?.email || user?.email || "");
      form.setValue("phone", profile?.phone || "");
    }
  }, [profile, user, form]);

  const onSubmit = async (data: OrderFormData) => {
    try {
      await createOrderMutation.mutateAsync({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        serviceType: data.serviceType,
        projectDescription: data.projectDescription,
        budget: data.budget,
        timeline: data.timeline,
      });
      
      setIsSubmitted(true);
      toast.success("Order submitted successfully!");
    } catch (error) {
      toast.error("Failed to submit order. Please try again.");
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    setStep(1);
    form.reset();
    onOpenChange(false);
  };

  const nextStep = () => {
    if (step === 1 && !selectedService) {
      toast.error("Please select a service type");
      return;
    }
    setStep(2);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <AnimatePresence mode="wait">
          {isSubmitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-12 px-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="inline-flex p-5 rounded-full bg-gradient-to-br from-emerald-500/20 to-green-500/10 mb-6"
              >
                <CheckCircle2 className="w-16 h-16 text-emerald-500" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-2">Order Submitted!</h2>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  We&apos;ve received your project request and will get back to you within 24-48 hours.
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8"
              >
                <Button onClick={handleClose} size="lg" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Done
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Header */}
              <div className="p-6 pb-4 border-b border-border/50 bg-gradient-to-br from-primary/5 to-transparent">
                <DialogHeader>
                  <DialogTitle className="text-xl flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Plus className="w-5 h-5 text-primary" />
                    </div>
                    Create New Order
                  </DialogTitle>
                  <DialogDescription>
                    {step === 1 ? "Select a service to get started" : "Fill in project details"}
                  </DialogDescription>
                </DialogHeader>

                {/* Progress Steps */}
                <div className="flex items-center gap-2 mt-4">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    step >= 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">1</span>
                    Service
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    step >= 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">2</span>
                    Details
                  </div>
                </div>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-6">
                  <AnimatePresence mode="wait">
                    {step === 1 ? (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        {/* Service Selection */}
                        <FormField
                          control={form.control}
                          name="serviceType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="sr-only">Service Type</FormLabel>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {services.map((service) => {
                                  const isSelected = field.value === service.value;
                                  const ServiceIcon = service.icon;
                                  return (
                                    <motion.button
                                      key={service.value}
                                      type="button"
                                      whileHover={{ scale: 1.02 }}
                                      whileTap={{ scale: 0.98 }}
                                      onClick={() => field.onChange(service.value)}
                                      className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                                        isSelected
                                          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                                      }`}
                                    >
                                      {isSelected && (
                                        <motion.div
                                          layoutId="serviceCheck"
                                          className="absolute top-3 right-3"
                                        >
                                          <CheckCircle2 className="w-5 h-5 text-primary" />
                                        </motion.div>
                                      )}
                                      <div className={`inline-flex p-2.5 rounded-lg mb-3 ${
                                        isSelected 
                                          ? "bg-primary/10" 
                                          : "bg-muted"
                                      }`}>
                                        <ServiceIcon className={`w-5 h-5 ${
                                          isSelected ? "text-primary" : "text-muted-foreground"
                                        }`} />
                                      </div>
                                      <h3 className="font-semibold text-foreground">{service.label}</h3>
                                      <p className="text-sm text-muted-foreground mt-0.5">
                                        {service.description}
                                      </p>
                                    </motion.button>
                                  );
                                })}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="flex justify-end pt-4">
                          <Button 
                            type="button" 
                            onClick={nextStep}
                            className="gap-2"
                          >
                            Continue
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-5"
                      >
                        {/* Selected Service Display */}
                        {selectedService && serviceConfig[selectedService] && (
                          <div className={`p-3 rounded-lg bg-gradient-to-r ${serviceConfig[selectedService].gradient} border border-border/50 flex items-center gap-3`}>
                            {(() => {
                              const ServiceIcon = serviceConfig[selectedService].icon;
                              return <ServiceIcon className={`w-5 h-5 ${serviceConfig[selectedService].color}`} />;
                            })()}
                            <span className="font-medium text-sm">{serviceConfig[selectedService].label}</span>
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="ml-auto text-xs text-muted-foreground hover:text-foreground underline"
                            >
                              Change
                            </button>
                          </div>
                        )}

                        {/* Contact Info */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <User className="w-4 h-4" /> Contact Information
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <FormField
                              control={form.control}
                              name="fullName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Full Name *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                      <Input placeholder="John Doe" className="pl-10" {...field} />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                      <Input type="email" placeholder="john@example.com" className="pl-10" {...field} />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Phone *</FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                      <Input placeholder="+251 912 345 678" className="pl-10" {...field} />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        {/* Project Description */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Project Details
                          </h4>
                          <FormField
                            control={form.control}
                            name="projectDescription"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Project Description *</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Describe your project goals, requirements, and any specific features you need..."
                                    className="min-h-[120px] resize-none"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription className="flex items-center justify-between">
                                  <span>Minimum 50 characters</span>
                                  <span className={field.value.length >= 50 ? "text-emerald-500" : "text-muted-foreground"}>
                                    {field.value.length}/50
                                  </span>
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Optional Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="budget"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center gap-2">
                                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                                  Budget Range
                                  <span className="text-xs text-muted-foreground">(Optional)</span>
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select budget" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {budgetRanges.map((range) => (
                                      <SelectItem key={range.value} value={range.value}>
                                        {range.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="timeline"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center gap-2">
                                  <Timer className="w-4 h-4 text-muted-foreground" />
                                  Timeline
                                  <span className="text-xs text-muted-foreground">(Optional)</span>
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select timeline" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {timelines.map((timeline) => (
                                      <SelectItem key={timeline.value} value={timeline.value}>
                                        {timeline.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                          <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                            Back
                          </Button>
                          <div className="flex gap-3">
                            <Button type="button" variant="outline" onClick={handleClose}>
                              Cancel
                            </Button>
                            <Button type="submit" disabled={createOrderMutation.isPending} className="gap-2">
                              {createOrderMutation.isPending ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  Submitting...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4" />
                                  Submit Order
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  color,
  gradient 
}: { 
  title: string; 
  value: number; 
  icon: any; 
  color: string;
  gradient: string;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="relative overflow-hidden border-border/50 hover:border-primary/20 transition-colors group">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
        <CardContent className="p-4 relative">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground">{title}</p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Client Orders View
function ClientOrdersView() {
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState("");
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: orders = [], isLoading: ordersLoading } = useUserOrders();
  const { data: reviews = {} } = useUserReviews();
  const createReviewMutation = useCreateReview();

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter(order => order.status === statusFilter);
  }, [orders, statusFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    inProgress: orders.filter(o => o.status === "in_progress").length,
    completed: orders.filter(o => o.status === "completed").length,
  }), [orders]);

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
    } catch {
      toast.error("Failed to submit review.");
    }
  };

  if (ordersLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Orders</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your project orders
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Button 
            size="lg" 
            className="gap-2 shadow-lg shadow-primary/20 w-full sm:w-auto" 
            onClick={() => setOrderDialogOpen(true)}
          >
            <Plus className="w-5 h-5" />
            New Order
          </Button>
        </motion.div>
      </div>

      {/* New Order Dialog */}
      <NewOrderDialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen} />

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <StatCard 
          title="Total Orders" 
          value={stats.total} 
          icon={Package} 
          color="text-primary"
          gradient="from-primary/20 to-primary/5"
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={Clock} 
          color="text-amber-500"
          gradient="from-amber-500/20 to-orange-500/5"
        />
        <StatCard 
          title="In Progress" 
          value={stats.inProgress} 
          icon={Activity} 
          color="text-blue-500"
          gradient="from-blue-500/20 to-cyan-500/5"
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={CheckCircle} 
          color="text-emerald-500"
          gradient="from-emerald-500/20 to-green-500/5"
        />
      </motion.div>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
          <TabsList className="w-full sm:w-auto grid grid-cols-4 sm:inline-flex h-auto p-1">
            <TabsTrigger value="all" className="text-xs sm:text-sm px-2 sm:px-4">
              All ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="pending" className="text-xs sm:text-sm px-2 sm:px-4">
              Pending ({stats.pending})
            </TabsTrigger>
            <TabsTrigger value="in_progress" className="text-xs sm:text-sm px-2 sm:px-4">
              Active ({stats.inProgress})
            </TabsTrigger>
            <TabsTrigger value="completed" className="text-xs sm:text-sm px-2 sm:px-4">
              Done ({stats.completed})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="text-center py-16 bg-gradient-to-br from-muted/30 to-transparent border-dashed">
            <CardContent className="space-y-4">
              <div className="inline-flex p-5 rounded-2xl bg-muted/50">
                <Package className="w-12 h-12 text-muted-foreground/50" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-foreground">
                  {statusFilter === "all" ? "No orders yet" : `No ${statusFilter.replace("_", " ")} orders`}
                </h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  {statusFilter === "all" 
                    ? "Start your first project with us today and bring your ideas to life!"
                    : "You don't have any orders with this status yet."}
                </p>
              </div>
              {statusFilter === "all" && (
                <Button 
                  size="lg" 
                  className="gap-2 mt-4" 
                  onClick={() => setOrderDialogOpen(true)}
                >
                  <Sparkles className="w-4 h-4" /> 
                  Start Your First Project
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {filteredOrders.map((order) => {
            const statusInfo = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
            const service = serviceConfig[order.service_type] || { label: "Custom", icon: Package, color: "text-primary", gradient: "from-primary/20 to-primary/5" };
            const hasReviewed = !!reviews[order.id];
            const canReview = order.status === "completed" && !hasReviewed;
            const StatusIcon = statusInfo.icon;
            const ServiceIcon = service.icon;

            return (
              <motion.div key={order.id} variants={itemVariants}>
                <Card className="h-full flex flex-col overflow-hidden group hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 border-border/50 hover:border-primary/30">
                  {/* Card Header with Gradient */}
                  <div className={`p-4 bg-gradient-to-r ${service.gradient} border-b border-border/30`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-background/80 backdrop-blur-sm shadow-sm">
                          <ServiceIcon className={`w-5 h-5 ${service.color}`} />
                        </div>
                        <div>
                          <CardTitle className="text-base leading-tight">
                            {service.label}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(order.created_at).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-xs shrink-0 ${statusInfo.color}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Card Content */}
                  <CardContent className="flex-grow flex flex-col p-4">
                    <p className="text-sm text-muted-foreground line-clamp-3 flex-grow">
                      {order.project_description}
                    </p>
                    
                    {(order.budget || order.timeline) && (
                      <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border/30">
                        {order.budget && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-muted/50 text-muted-foreground">
                            <DollarSign className="w-3 h-3" />
                            {order.budget}
                          </span>
                        )}
                        {order.timeline && (
                          <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-muted/50 text-muted-foreground">
                            <Timer className="w-3 h-3" />
                            {order.timeline}
                          </span>
                        )}
                      </div>
                    )}
                    
                    {/* Actions */}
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
                              variant="default"
                              size="sm"
                              onClick={() => setReviewOrderId(order.id)}
                              className="gap-2 shadow-md"
                            >
                              <Star className="w-4 h-4" /> Leave Review
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md">
                            <DialogHeader className="text-center pb-4">
                              <div className="inline-flex p-3 rounded-full bg-amber-500/10 mx-auto mb-3">
                                <Star className="w-8 h-8 text-amber-500" />
                              </div>
                              <DialogTitle className="text-xl">Share Your Experience</DialogTitle>
                              <DialogDescription>
                                Your feedback helps us improve and helps others make decisions.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-6">
                              <div className="flex items-center justify-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                                  >
                                    <Star
                                      className={`w-10 h-10 transition-all ${
                                        star <= reviewRating
                                          ? "text-amber-400 fill-amber-400 drop-shadow-lg"
                                          : "text-muted-foreground/20"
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
                                className="w-full gap-2"
                                size="lg"
                              >
                                {createReviewMutation.isPending ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Submitting...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-4 h-4" />
                                    Submit Review
                                  </>
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                      {hasReviewed && (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                          <CheckCircle className="w-3 h-3 mr-1" /> Reviewed
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

// Admin Orders View
function AdminOrdersView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data: orders = [], isLoading: ordersLoading } = useAllOrders();
  const updateOrderStatusMutation = useUpdateOrderStatus();

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.service_type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatusMutation.mutateAsync({ orderId, status });
      toast.success("Order status updated");
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  // Stats
  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    inProgress: orders.filter(o => o.status === "in_progress").length,
    completed: orders.filter(o => o.status === "completed").length,
    cancelled: orders.filter(o => o.status === "cancelled").length,
  }), [orders]);

  if (ordersLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">All Orders</h1>
          <p className="text-muted-foreground mt-1">
            Manage and update order statuses
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
      >
        <StatCard 
          title="Total" 
          value={stats.total} 
          icon={Package} 
          color="text-primary"
          gradient="from-primary/20 to-primary/5"
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={Clock} 
          color="text-amber-500"
          gradient="from-amber-500/20 to-orange-500/5"
        />
        <StatCard 
          title="In Progress" 
          value={stats.inProgress} 
          icon={Activity} 
          color="text-blue-500"
          gradient="from-blue-500/20 to-cyan-500/5"
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={CheckCircle} 
          color="text-emerald-500"
          gradient="from-emerald-500/20 to-green-500/5"
        />
        <StatCard 
          title="Cancelled" 
          value={stats.cancelled} 
          icon={XCircle} 
          color="text-red-500"
          gradient="from-red-500/20 to-rose-500/5"
        />
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px] h-11">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Orders Table / Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="border-border/50 overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Project Orders</CardTitle>
                <CardDescription>
                  {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""} found
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex p-4 rounded-2xl bg-muted/50 mb-4">
                  <Package className="w-10 h-10 text-muted-foreground/50" />
                </div>
                <p className="text-muted-foreground">No orders found</p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-[250px]">Client</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Budget</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => {
                        const service = serviceConfig[order.service_type] || { label: order.service_type, icon: Package, color: "text-muted-foreground" };
                        const ServiceIcon = service.icon;
                        return (
                          <TableRow key={order.id} className="group">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                                  <span className="text-sm font-semibold text-primary">
                                    {order.full_name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div className="min-w-0">
                                  <p className="font-medium truncate">{order.full_name}</p>
                                  <p className="text-xs text-muted-foreground truncate">{order.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="gap-1.5">
                                <ServiceIcon className={`w-3 h-3 ${service.color}`} />
                                {service.label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {order.budget || "—"}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={order.status}
                                onValueChange={(value) => updateOrderStatus(order.id, value as OrderStatus)}
                              >
                                <SelectTrigger className="w-[140px] h-9">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">
                                    <span className="flex items-center gap-2">
                                      <Clock className="w-3 h-3 text-amber-500" />
                                      Pending
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="in_progress">
                                    <span className="flex items-center gap-2">
                                      <Activity className="w-3 h-3 text-blue-500" />
                                      In Progress
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="completed">
                                    <span className="flex items-center gap-2">
                                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                                      Completed
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="cancelled">
                                    <span className="flex items-center gap-2">
                                      <XCircle className="w-3 h-3 text-red-500" />
                                      Cancelled
                                    </span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric"
                              })}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setDetailDialogOpen(true);
                                }}
                              >
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-border">
                  {filteredOrders.map((order) => {
                    const statusInfo = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
                    const service = serviceConfig[order.service_type] || { label: order.service_type, icon: Package, color: "text-muted-foreground", gradient: "from-muted to-muted/50" };
                    const ServiceIcon = service.icon;
                    const StatusIcon = statusInfo.icon;

                    return (
                      <div key={order.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                              <span className="text-sm font-semibold text-primary">
                                {order.full_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{order.full_name}</p>
                              <p className="text-xs text-muted-foreground truncate">{order.email}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className={`text-xs shrink-0 ${statusInfo.color}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusInfo.label}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="gap-1">
                            <ServiceIcon className={`w-3 h-3 ${service.color}`} />
                            {service.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Select
                            value={order.status}
                            onValueChange={(value) => updateOrderStatus(order.id, value as OrderStatus)}
                          >
                            <SelectTrigger className="flex-1 h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedOrder(order);
                              setDetailDialogOpen(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Order Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden">
          {selectedOrder && (() => {
            const statusInfo = statusConfig[selectedOrder.status as keyof typeof statusConfig] || statusConfig.pending;
            const service = serviceConfig[selectedOrder.service_type] || { label: selectedOrder.service_type, icon: Package, color: "text-muted-foreground", gradient: "from-muted to-muted/50" };
            const ServiceIcon = service.icon;

            return (
              <>
                {/* Header with gradient */}
                <div className={`p-6 bg-gradient-to-r ${service.gradient} border-b border-border/30`}>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-background/80 backdrop-blur-sm shadow-sm">
                      <ServiceIcon className={`w-6 h-6 ${service.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <DialogTitle className="text-lg">{service.label}</DialogTitle>
                      <DialogDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(selectedOrder.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </DialogDescription>
                    </div>
                    <Badge variant="outline" className={statusInfo.color}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                  {/* Client Info */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" /> Client Information
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Name</p>
                        <p className="font-medium">{selectedOrder.full_name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="font-medium text-sm truncate">{selectedOrder.email}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Phone</p>
                        <p className="font-medium">{selectedOrder.phone || "—"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Project Details */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Project Details
                    </h4>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                      <p className="text-sm leading-relaxed">{selectedOrder.project_description}</p>
                    </div>
                    <div className="flex gap-4 mt-4">
                      {selectedOrder.budget && (
                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Budget:</span>
                          <span className="font-medium">{selectedOrder.budget}</span>
                        </div>
                      )}
                      {selectedOrder.timeline && (
                        <div className="flex items-center gap-2 text-sm">
                          <Timer className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Timeline:</span>
                          <span className="font-medium">{selectedOrder.timeline}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Update */}
                  <div className="pt-4 border-t border-border/50">
                    <label className="text-sm font-medium mb-2 block">Update Status</label>
                    <Select
                      value={selectedOrder.status}
                      onValueChange={(value) => {
                        updateOrderStatus(selectedOrder.id, value as OrderStatus);
                        setSelectedOrder({ ...selectedOrder, status: value });
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-amber-500" />
                            Pending
                          </span>
                        </SelectItem>
                        <SelectItem value="in_progress">
                          <span className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-500" />
                            In Progress
                          </span>
                        </SelectItem>
                        <SelectItem value="completed">
                          <span className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            Completed
                          </span>
                        </SelectItem>
                        <SelectItem value="cancelled">
                          <span className="flex items-center gap-2">
                            <XCircle className="w-4 h-4 text-red-500" />
                            Cancelled
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main Orders Page - Role-based routing
export default function OrdersPage() {
  const isAdmin = useAuthStore((state) => state.isAdmin);

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
        {isAdmin ? <AdminOrdersView /> : <ClientOrdersView />}
      </div>
    </div>
  );
}
