"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import { useUpdateProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  LayoutDashboard,
  Package,
  Settings,
  FileText,
  LogOut,
  ChevronRight,
  User,
  Phone,
  Save,
  Mail,
  Shield,
  Loader2,
  Users,
  Star,
  HelpCircle,
  Sparkles,
  ExternalLink,
} from "lucide-react";

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const signOut = useAuthStore((state) => state.signOut);
  
  const [settingsOpen, setSettingsOpen] = useState(false);
  const updateProfileMutation = useUpdateProfile();

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || "User";
  const email = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.setValue("fullName", profile.full_name || "");
      form.setValue("phone", profile.phone || "");
    }
  }, [profile, form]);

  const onSubmit = async (data: FormData) => {
    try {
      await updateProfileMutation.mutateAsync({
        fullName: data.fullName,
        phone: data.phone,
      });
      toast.success("Profile updated successfully!");
      setSettingsOpen(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  // Build navigation items based on user role
  const clientNavItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/support", label: "Help & Support", icon: HelpCircle },
  ];

  const adminNavItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/orders", label: "All Orders", icon: Package },
    { href: "/dashboard/clients", label: "Clients", icon: Users },
    { href: "/dashboard/blogs", label: "Blog Posts", icon: FileText },
    { href: "/dashboard/reviews", label: "Reviews", icon: Star },
  ];

  const navItems = isAdmin ? adminNavItems : clientNavItems;

  const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) => {
    const isActive = pathname === href;
    
    return (
      <Link href={href}>
        <motion.div
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          className={cn(
            "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
            isActive
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {/* Active background */}
          {isActive && (
            <motion.div
              layoutId="activeNav"
              className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 rounded-xl shadow-lg shadow-primary/25"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          
          {/* Hover background */}
          {!isActive && (
            <div className="absolute inset-0 rounded-xl bg-muted/0 hover:bg-muted/50 transition-colors" />
          )}
          
          <Icon className={cn("w-5 h-5 relative z-10", isActive && "drop-shadow-sm")} />
          <span className="relative z-10">{label}</span>
          
          {isActive && (
            <ChevronRight className="w-4 h-4 ml-auto relative z-10 opacity-70" />
          )}
        </motion.div>
      </Link>
    );
  };

  return (
    <aside className="h-screen w-64 bg-card/95 backdrop-blur-xl border-r border-border/50 flex flex-col shadow-xl shadow-black/5">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Logo */}
      <div className="relative p-6">
        <Link href="/" className="flex items-center gap-3 group">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg group-hover:blur-xl transition-all" />
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25">
              <span className="text-primary-foreground font-bold text-lg">G</span>
            </div>
          </motion.div>
          <div className="flex flex-col">
            <span className="font-bold text-lg text-foreground">gof IT</span>
            <span className="text-[10px] text-muted-foreground -mt-0.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Dashboard
            </span>
          </div>
          <ExternalLink className="w-3 h-3 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>

      {/* User Profile Card */}
      <div className="relative px-4 mb-4">
        <motion.div 
          whileHover={{ scale: 1.01 }}
          className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-muted/50 to-muted/30"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl" />
          
          <div className="relative flex items-center gap-3 p-3">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md" />
              <Avatar className="relative h-11 w-11 border-2 border-primary/30 shadow-md">
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {isAdmin && (
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-amber-500 rounded-full border-2 border-card flex items-center justify-center">
                  <Shield className="w-2.5 h-2.5 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{email}</p>
            </div>
          </div>
        </motion.div>
      </div>

      <Separator className="mb-4 opacity-50" />

      {/* Navigation */}
      <nav className="flex-1 px-4 overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}
          
          {/* Settings as Sheet Trigger */}
          <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left",
                  "text-muted-foreground hover:text-foreground"
                )}
              >
                <div className="absolute inset-0 rounded-xl bg-muted/0 hover:bg-muted/50 transition-colors" />
                <Settings className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Settings</span>
              </motion.button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md border-l border-border/50 bg-card/95 backdrop-blur-xl">
              <SheetHeader className="text-left">
                <SheetTitle className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Settings className="w-5 h-5 text-primary" />
                  </div>
                  Profile Settings
                </SheetTitle>
                <SheetDescription>
                  Update your personal information
                </SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 space-y-6">
                {/* Profile Preview */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-muted/50 to-muted/30 p-4"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                  
                  <div className="relative flex items-center gap-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg" />
                      <Avatar className="relative h-16 w-16 border-2 border-primary/30 shadow-lg">
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-xl font-bold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-foreground">{displayName}</p>
                        {isAdmin && (
                          <Badge className="gap-1 text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                            <Shield className="w-3 h-3" /> Admin
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Mail className="w-3 h-3" />
                        {email}
                      </p>
                    </div>
                  </div>
                </motion.div>

                <Separator className="opacity-50" />

                {/* Form */}
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-muted-foreground">
                            <User className="w-4 h-4" />
                            Full Name
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your full name" 
                              className="h-11 bg-muted/30 border-border/50 focus:border-primary/50"
                              {...field} 
                            />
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
                          <FormLabel className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="w-4 h-4" />
                            Phone Number
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="+251 912 345 678" 
                              className="h-11 bg-muted/30 border-border/50 focus:border-primary/50"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full h-11 gap-2 shadow-lg shadow-primary/20"
                      disabled={updateProfileMutation.isPending}
                    >
                      {updateProfileMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </form>
                </Form>

                <Separator className="opacity-50" />

                {/* Account Info */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                    Account Information
                  </h3>
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between items-center py-3 px-4 rounded-xl bg-muted/30 border border-border/30">
                      <span className="text-muted-foreground">Account Type</span>
                      <Badge variant={isAdmin ? "default" : "secondary"} className={isAdmin ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0" : ""}>
                        {isAdmin ? "Administrator" : "Client"}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center py-3 px-4 rounded-xl bg-muted/30 border border-border/30">
                      <span className="text-muted-foreground">Member Since</span>
                      <span className="text-foreground font-medium">
                        {profile?.created_at
                          ? new Date(profile.created_at).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                            })
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      {/* Sign Out Button */}
      <div className="relative p-4 border-t border-border/30">
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl h-11 transition-colors"
            onClick={handleSignOut}
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </Button>
        </motion.div>
      </div>
    </aside>
  );
}
