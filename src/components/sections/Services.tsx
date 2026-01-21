"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Globe,
  Smartphone,
  Brain,
  Database,
  ArrowRight,
  Check,
} from "lucide-react";

const services = [
  {
    id: "web",
    icon: Globe,
    title: "Website Development",
    description:
      "Modern, responsive, and SEO-optimized websites tailored to your business needs.",
    features: [
      "Business websites & landing pages",
      "E-commerce solutions",
      "Custom web applications",
      "SEO optimization",
      "Performance focused",
    ],
    color: "from-teal-600 to-cyan-500",
    bgColor: "bg-teal-500/10",
  },
  {
    id: "mobile",
    icon: Smartphone,
    title: "Mobile App Development",
    description:
      "User-friendly, scalable, and performance-focused Android & iOS applications.",
    features: [
      "Android development",
      "iOS development",
      "Cross-platform apps",
      "UI/UX design",
      "App maintenance",
    ],
    color: "from-slate-500 to-slate-400",
    bgColor: "bg-purple-500/10",
  },
  {
    id: "ai",
    icon: Brain,
    title: "AI Training",
    description:
      "High-quality data labeling, annotation, and AI/ML model training support.",
    features: [
      "Data labeling & annotation",
      "Model training support",
      "Quality datasets",
      "Machine learning projects",
      "AI consulting",
    ],
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-500/10",
  },
  {
    id: "data",
    icon: Database,
    title: "Data Entry Services",
    description:
      "Accurate, fast, and confidential data entry, cleaning, and management services.",
    features: [
      "Accurate data entry",
      "Data cleaning & formatting",
      "Data management",
      "Confidential handling",
      "Fast turnaround",
    ],
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export function Services() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 md:py-32 relative" id="services">
      {/* Background */}
      <div className="absolute inset-0 bg-muted/30" />
      <div className="absolute inset-0 grid-pattern opacity-30" />

      <div className="container relative mx-auto px-4 md:px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Our <span className="gradient-text">Services</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            We deliver comprehensive digital solutions to help your business thrive
            in the modern digital landscape.
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
        >
          {services.map((service) => (
            <motion.div key={service.id} variants={cardVariants}>
              <Card
                id={service.id}
                className="group h-full relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 hover:shadow-xl transition-all duration-500"
              >
                {/* Gradient Background on Hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                />

                <CardHeader className="relative">
                  <div className="flex items-start justify-between">
                    <div
                      className={`p-3 rounded-xl ${service.bgColor} mb-4`}
                    >
                      <service.icon className="w-6 h-6 text-foreground" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                  <CardTitle className="text-xl md:text-2xl">
                    {service.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {service.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="relative">
                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-3 text-sm text-muted-foreground"
                      >
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-12"
        >
          <Link href="/order">
            <Button
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            >
              Order a Project
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
