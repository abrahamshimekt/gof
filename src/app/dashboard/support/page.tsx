"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  Send,
  Loader2,
  FileQuestion,
  Lightbulb,
  Shield,
  CreditCard,
  Package,
  CheckCircle,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Headphones,
  BookOpen,
} from "lucide-react";
import { redirect } from "next/navigation";

const formSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(20, "Message must be at least 20 characters"),
});

type FormData = z.infer<typeof formSchema>;

const faqs = [
  {
    question: "How long does it typically take to complete a project?",
    answer: "Project timelines vary based on complexity. Simple websites take 1-2 weeks, while complex applications can take 1-3 months. We'll provide a detailed timeline in your project proposal.",
    icon: Clock,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept bank transfers, mobile money (Telebirr, M-Pesa), and international payments via PayPal. Payment is typically split into milestones for larger projects.",
    icon: CreditCard,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    question: "How can I track my project progress?",
    answer: "You can track your project status directly from your dashboard under 'My Orders'. You'll also receive email updates when your project status changes.",
    icon: Package,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  {
    question: "What happens after I submit an order?",
    answer: "Our team reviews your request within 24-48 hours. We'll contact you to discuss requirements in detail and provide a formal proposal with timeline and pricing.",
    icon: FileQuestion,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    question: "Do you provide ongoing support after project completion?",
    answer: "Yes! We offer 30 days of free support after project delivery. Extended support and maintenance packages are available for ongoing needs.",
    icon: Shield,
    color: "text-teal-500",
    bg: "bg-teal-500/10",
  },
  {
    question: "Can I request changes during development?",
    answer: "Minor changes are accommodated within the project scope. Major scope changes may require timeline and budget adjustments, which we'll discuss with you first.",
    icon: Lightbulb,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
  },
];

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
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

export default function SupportPage() {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isLoading = useAuthStore((state) => state.isLoading);
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    // Simulate sending message (in production, this would call an API)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success("Your message has been sent! We'll get back to you soon.");
    setIsSubmitting(false);
    setIsSubmitted(true);
    form.reset();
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

  // Redirect admins to dashboard
  if (isAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen">
      <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
              <Headphones className="w-6 h-6 text-primary" />
            </div>
            Help & Support
          </h1>
          <p className="text-muted-foreground mt-2">
            Get help with your projects or contact our support team
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - FAQ & Contact Info */}
          <div className="lg:col-span-2 space-y-6 lg:space-y-8">
            {/* Quick Contact Cards */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
            >
              <motion.div variants={itemVariants}>
                <Card className="relative overflow-hidden border-border/50 hover:border-primary/30 transition-all group hover:shadow-lg hover:shadow-primary/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 opacity-50 group-hover:opacity-70 transition-opacity" />
                  <div className="absolute -top-8 -right-8 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
                  <CardContent className="relative p-4 sm:p-5 text-center">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="inline-flex p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 mb-3 shadow-lg shadow-primary/10"
                    >
                      <Mail className="w-5 h-5 text-primary" />
                    </motion.div>
                    <h3 className="font-semibold text-sm mb-1">Email Us</h3>
                    <p className="text-xs text-muted-foreground">support@gofit.com</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="relative overflow-hidden border-border/50 hover:border-teal-500/30 transition-all group hover:shadow-lg hover:shadow-teal-500/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-teal-500/5 opacity-50 group-hover:opacity-70 transition-opacity" />
                  <div className="absolute -top-8 -right-8 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl" />
                  <CardContent className="relative p-4 sm:p-5 text-center">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="inline-flex p-3 rounded-xl bg-gradient-to-br from-teal-500/20 to-teal-500/10 mb-3 shadow-lg shadow-teal-500/10"
                    >
                      <Phone className="w-5 h-5 text-teal-600" />
                    </motion.div>
                    <h3 className="font-semibold text-sm mb-1">Call Us</h3>
                    <p className="text-xs text-muted-foreground">+251 912 345 678</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="relative overflow-hidden border-border/50 hover:border-amber-500/30 transition-all group hover:shadow-lg hover:shadow-amber-500/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-amber-500/5 opacity-50 group-hover:opacity-70 transition-opacity" />
                  <div className="absolute -top-8 -right-8 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl" />
                  <CardContent className="relative p-4 sm:p-5 text-center">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="inline-flex p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-500/10 mb-3 shadow-lg shadow-amber-500/10"
                    >
                      <Clock className="w-5 h-5 text-amber-600" />
                    </motion.div>
                    <h3 className="font-semibold text-sm mb-1">Response Time</h3>
                    <p className="text-xs text-muted-foreground">Within 24 hours</p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            {/* FAQ Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border/50 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Frequently Asked Questions
                  </CardTitle>
                  <CardDescription>
                    Find quick answers to common questions
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <Accordion type="single" collapsible className="w-full">
                    {faqs.map((faq, index) => {
                      const Icon = faq.icon;
                      return (
                        <AccordionItem key={index} value={`item-${index}`} className="border-border/30">
                          <AccordionTrigger className="text-left hover:no-underline py-4 group">
                            <div className="flex items-center gap-3">
                              <motion.div 
                                whileHover={{ scale: 1.1 }}
                                className={`p-2 rounded-lg ${faq.bg} transition-transform`}
                              >
                                <Icon className={`w-4 h-4 ${faq.color}`} />
                              </motion.div>
                              <span className="text-sm font-medium group-hover:text-primary transition-colors">{faq.question}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground pl-12 pr-4 pb-4 text-sm leading-relaxed">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-border/50 sticky top-8 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
              <CardHeader className="relative bg-gradient-to-r from-muted/50 to-transparent border-b border-border/30">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  Send a Message
                </CardTitle>
                <CardDescription>
                  Can&apos;t find what you&apos;re looking for? Send us a message.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative pt-6">
                <AnimatePresence mode="wait">
                  {isSubmitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="text-center py-8"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.1 }}
                        className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/10 mb-4"
                      >
                        <CheckCircle className="w-10 h-10 text-emerald-500" />
                      </motion.div>
                      <h3 className="font-semibold text-lg mb-2">Message Sent!</h3>
                      <p className="text-sm text-muted-foreground mb-6">
                        We&apos;ll get back to you within 24 hours.
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => setIsSubmitted(false)}
                        className="gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        Send Another Message
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                          {/* Pre-filled info */}
                          <div className="p-3 rounded-xl bg-muted/30 border border-border/30 text-sm">
                            <p className="text-muted-foreground">
                              Sending as: <span className="text-foreground font-medium">
                                {profile?.full_name || user?.user_metadata?.full_name || "User"}
                              </span>
                            </p>
                            <p className="text-muted-foreground text-xs mt-1 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {user?.email}
                            </p>
                          </div>

                          <FormField
                            control={form.control}
                            name="subject"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-muted-foreground">Subject</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="What do you need help with?" 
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
                            name="message"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-muted-foreground">Message</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Describe your issue or question in detail..."
                                    className="min-h-[120px] resize-none bg-muted/30 border-border/50 focus:border-primary/50"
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
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                Send Message
                              </>
                            )}
                          </Button>
                        </form>
                      </Form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Additional Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <Card className="relative overflow-hidden border-primary/20">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10" />
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
            <CardContent className="relative p-6 sm:p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <h3 className="font-bold text-xl mb-2 flex items-center gap-2 justify-center md:justify-start">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Ready to start a new project?
                  </h3>
                  <p className="text-muted-foreground">
                    Submit a project request and we&apos;ll get back to you with a proposal.
                  </p>
                </div>
                <Link href="/dashboard/orders">
                  <Button size="lg" className="gap-2 shadow-lg shadow-primary/25">
                    <Package className="w-5 h-5" />
                    Start a Project
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
