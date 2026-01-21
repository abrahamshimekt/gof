"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/stores/authStore";
import { useAllClients } from "@/hooks/useProfile";
import { useOrdersByUserId, useCreateOrderForClient } from "@/hooks/useOrders";
import { Profile } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import {
  Users,
  Search,
  Loader2,
  Package,
  Calendar,
  Mail,
  Phone,
  Plus,
  Eye,
  Globe,
  Smartphone,
  Brain,
  Database,
  Sparkles,
  UserCircle,
  TrendingUp,
} from "lucide-react";
import { redirect } from "next/navigation";

const formSchema = z.object({
  serviceType: z.string().min(1, "Please select a service type"),
  projectDescription: z.string().min(50, "Please provide at least 50 characters"),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  status: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const services = [
  { value: "website", label: "Website Development", icon: Globe, color: "text-blue-500" },
  { value: "mobile", label: "Mobile App Development", icon: Smartphone, color: "text-purple-500" },
  { value: "ai", label: "AI Training", icon: Brain, color: "text-emerald-500" },
  { value: "data", label: "Data Entry Services", icon: Database, color: "text-orange-500" },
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

const statusConfig = {
  pending: { label: "Pending", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  in_progress: { label: "In Progress", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  completed: { label: "Completed", color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  cancelled: { label: "Cancelled", color: "bg-red-500/10 text-red-600 border-red-500/20" },
};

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

// Client Detail Dialog Component
function ClientDetailDialog({ client, onClose }: { client: Profile; onClose: () => void }) {
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const { data: orders = [], isLoading: ordersLoading } = useOrdersByUserId(client.id);
  const createOrderMutation = useCreateOrderForClient();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceType: "",
      projectDescription: "",
      budget: "",
      timeline: "",
      status: "pending",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createOrderMutation.mutateAsync({
        userId: client.id,
        fullName: client.full_name || "Client",
        email: client.email,
        phone: client.phone || "",
        serviceType: data.serviceType,
        projectDescription: data.projectDescription,
        budget: data.budget,
        timeline: data.timeline,
        status: (data.status as any) || "pending",
      });
      toast.success("Order created successfully!");
      setShowCreateOrder(false);
      form.reset();
    } catch (error) {
      toast.error("Failed to create order");
    }
  };

  const initials = (client.full_name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
      {/* Header with gradient */}
      <div className="relative p-6 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border/30">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        
        <DialogHeader className="relative">
          <DialogTitle className="flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-primary" />
            Client Details
          </DialogTitle>
          <DialogDescription>View client information and manage their orders</DialogDescription>
        </DialogHeader>
      </div>

      <div className="p-6 space-y-6">
        {/* Client Info Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-muted/50 to-muted/30 p-5"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
          
          <div className="relative flex items-start gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg" />
              <Avatar className="relative h-16 w-16 border-2 border-primary/30 shadow-lg">
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{client.full_name || "Unnamed Client"}</h3>
              <div className="flex flex-col gap-1 mt-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" /> {client.email}
                </p>
                {client.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4" /> {client.phone}
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Member since {new Date(client.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setShowCreateOrder(!showCreateOrder)} 
              className="gap-2 shadow-lg shadow-primary/20"
            >
              <Plus className="w-4 h-4" />
              Create Order
            </Button>
          </div>
        </motion.div>

        {/* Create Order Form */}
        <AnimatePresence>
          {showCreateOrder && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="border-primary/20 overflow-hidden">
                <CardHeader className="pb-3 bg-gradient-to-r from-primary/10 to-transparent border-b border-border/30">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Create Order for {client.full_name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="serviceType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Service Type *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-11 bg-muted/30 border-border/50">
                                    <SelectValue placeholder="Select a service" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {services.map((service) => {
                                    const Icon = service.icon;
                                    return (
                                      <SelectItem key={service.value} value={service.value}>
                                        <span className="flex items-center gap-2">
                                          <Icon className={`w-4 h-4 ${service.color}`} />
                                          {service.label}
                                        </span>
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Initial Status</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value || "pending"}>
                                <FormControl>
                                  <SelectTrigger className="h-11 bg-muted/30 border-border/50">
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="in_progress">In Progress</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="projectDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Project Description *</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Describe the project in detail..."
                                className="min-h-[100px] bg-muted/30 border-border/50"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="budget"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Budget Range</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-11 bg-muted/30 border-border/50">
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
                              <FormLabel>Timeline</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-11 bg-muted/30 border-border/50">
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

                      <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setShowCreateOrder(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createOrderMutation.isPending} className="gap-2 shadow-lg shadow-primary/20">
                          {createOrderMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              Create Order
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Client Orders */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground">
            <Package className="w-4 h-4" />
            Client Orders ({orders.length})
          </h4>
          {ordersLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed border-border/50">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
                className="inline-flex p-3 rounded-xl bg-muted/50 mb-3"
              >
                <Package className="w-8 h-8 text-muted-foreground/40" />
              </motion.div>
              <p className="text-sm text-muted-foreground">No orders from this client yet</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {orders.map((order) => {
                const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
                const service = services.find(s => s.value === order.service_type);
                const ServiceIcon = service?.icon || Package;
                return (
                  <motion.div
                    key={order.id}
                    variants={itemVariants}
                    className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30 hover:border-primary/30 transition-all group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${service?.color ? `bg-${service.color.replace('text-', '')}/10` : 'bg-muted'}`}>
                        <ServiceIcon className={`w-4 h-4 ${service?.color || 'text-muted-foreground'}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                          {service?.label || order.service_type}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {order.project_description.slice(0, 60)}...
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4 shrink-0">
                      <span className="text-xs text-muted-foreground hidden sm:block">
                        {new Date(order.created_at).toLocaleDateString()}
                      </span>
                      <Badge variant="outline" className={`${status.color} text-xs`}>
                        {status.label}
                      </Badge>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </DialogContent>
  );
}

export default function ClientsPage() {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<Profile | null>(null);

  const { data: clients = [], isLoading: clientsLoading } = useAllClients();

  // Filter clients
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        (client.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (client.phone || "").includes(searchQuery);
      return matchesSearch;
    });
  }, [clients, searchQuery]);

  // Stats
  const stats = useMemo(() => ({
    total: clients.length,
    thisMonth: clients.filter(c => {
      const createdAt = new Date(c.created_at);
      const now = new Date();
      return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
    }).length,
  }), [clients]);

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
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
                <Users className="w-6 h-6 text-primary" />
              </div>
              Clients
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage clients and create orders on their behalf
            </p>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-3 sm:gap-4 mb-6"
        >
          <motion.div variants={itemVariants}>
            <Card className="relative overflow-hidden border-border/50 hover:border-primary/30 transition-all group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/5 opacity-50 group-hover:opacity-70 transition-opacity" />
              <CardContent className="relative p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl sm:text-4xl font-bold text-foreground">{stats.total}</p>
                    <p className="text-sm text-muted-foreground">Total Clients</p>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 shadow-lg"
                  >
                    <Users className="w-6 h-6 text-blue-500" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="relative overflow-hidden border-border/50 hover:border-emerald-500/30 transition-all group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-green-500/5 opacity-50 group-hover:opacity-70 transition-opacity" />
              <CardContent className="relative p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl sm:text-4xl font-bold text-foreground">{stats.thisMonth}</p>
                    <p className="text-sm text-muted-foreground">New This Month</p>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/10 shadow-lg"
                  >
                    <TrendingUp className="w-6 h-6 text-emerald-500" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-muted/30 border-border/50 focus:border-primary/50"
            />
          </div>
        </motion.div>

        {/* Clients Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-border/50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-primary" />
                All Clients
              </CardTitle>
              <CardDescription>
                {filteredClients.length} client{filteredClients.length !== 1 ? "s" : ""} found
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {clientsLoading ? (
                <div className="flex justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : filteredClients.length === 0 ? (
                <div className="text-center py-16">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring" }}
                    className="inline-flex p-4 rounded-2xl bg-muted/50 mb-4"
                  >
                    <Users className="w-10 h-10 text-muted-foreground/40" />
                  </motion.div>
                  <p className="text-muted-foreground">No clients found</p>
                </div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid gap-px bg-border/30 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {filteredClients.map((client) => {
                    const initials = (client.full_name || "U")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <motion.div
                        key={client.id}
                        variants={itemVariants}
                        className="bg-card p-4 hover:bg-muted/30 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="absolute inset-0 bg-primary/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                            <Avatar className="relative h-12 w-12 border-2 border-border/50 group-hover:border-primary/30 transition-colors">
                              <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 text-primary text-sm font-semibold">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate group-hover:text-primary transition-colors">
                              {client.full_name || "Unnamed"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{client.email}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(client.created_at).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => setSelectedClient(client)}
                              >
                                <Eye className="w-4 h-4" />
                                <span className="hidden sm:inline">View</span>
                              </Button>
                            </DialogTrigger>
                            {selectedClient?.id === client.id && (
                              <ClientDetailDialog
                                client={selectedClient}
                                onClose={() => setSelectedClient(null)}
                              />
                            )}
                          </Dialog>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
