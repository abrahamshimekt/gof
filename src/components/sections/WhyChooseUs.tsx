"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Users,
  DollarSign,
  MessageSquare,
  Heart,
  Globe,
  Shield,
} from "lucide-react";

const reasons = [
  {
    icon: Users,
    title: "Skilled & Dedicated Team",
    description:
      "Our experienced professionals are committed to delivering excellence in every project.",
  },
  {
    icon: DollarSign,
    title: "Affordable & Scalable",
    description:
      "Cost-effective solutions that grow with your business needs without breaking the budget.",
  },
  {
    icon: MessageSquare,
    title: "Clear Communication",
    description:
      "Transparent project updates and open communication throughout the development process.",
  },
  {
    icon: Heart,
    title: "Client Satisfaction",
    description:
      "Your success is our priority. We go above and beyond to exceed expectations.",
  },
  {
    icon: Globe,
    title: "Local Expertise, Global Standards",
    description:
      "Ethiopian market knowledge combined with international best practices.",
  },
  {
    icon: Shield,
    title: "Reliability & Trust",
    description:
      "Secure, confidential handling of your projects with guaranteed quality delivery.",
  },
];

export function WhyChooseUs() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 md:py-32 relative overflow-hidden" id="why-us">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />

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
            Why Choose <span className="gradient-text">gof IT Solutions</span>?
          </h2>
          <p className="text-lg text-muted-foreground">
            We&apos;re not just another IT company. Here&apos;s what sets us apart from the rest.
          </p>
        </motion.div>

        {/* Reasons Grid */}
        <motion.div
          ref={ref}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {reasons.map((reason, index) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative"
            >
              <div className="relative p-6 md:p-8 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 h-full">
                {/* Gradient Overlay */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="relative">
                  {/* Icon */}
                  <div className="mb-4 inline-flex p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <reason.icon className="w-6 h-6 text-primary" />
                  </div>

                  {/* Number Badge */}
                  <div className="absolute top-0 right-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* Content */}
                  <h3 className="text-lg md:text-xl font-semibold mb-2">
                    {reason.title}
                  </h3>
                  <p className="text-muted-foreground text-sm md:text-base">
                    {reason.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
