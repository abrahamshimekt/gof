"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Users,
  Target,
  Clock,
  Award,
} from "lucide-react";

const highlights = [
  {
    icon: Users,
    label: "5-10 Professionals",
    description: "Skilled & dedicated team",
  },
  {
    icon: MapPin,
    label: "Addis Ababa, CMC",
    description: "Based in Ethiopia",
  },
  {
    icon: Target,
    label: "Client-Focused",
    description: "Tailored solutions",
  },
  {
    icon: Clock,
    label: "On-Time Delivery",
    description: "Meeting deadlines",
  },
];

export function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 md:py-32 relative overflow-hidden" id="about">
      {/* Background Gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />

      <div className="container relative mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <Badge
              variant="secondary"
              className="mb-4 px-3 py-1 border border-primary/20"
            >
              <Award className="w-3 h-3 mr-1" />
              About Us
            </Badge>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Building Digital{" "}
              <span className="gradient-text">Excellence</span> in Ethiopia
            </h2>

            <div className="space-y-4 text-muted-foreground text-lg">
              <p>
                <span className="font-semibold text-foreground">gof IT Solutions</span> is
                a growing IT company based in Addis Ababa, Ethiopia. With a skilled
                team of 5-10 professionals, we deliver reliable web, mobile, data,
                and AI-driven solutions tailored to our clients&apos; needs.
              </p>
              <p>
                We combine local expertise with global standards to help startups,
                SMEs, and enterprises succeed in the digital age. Our commitment to
                quality, reliability, and timely delivery has made us a trusted
                partner for businesses across Ethiopia and beyond.
              </p>
            </div>

            {/* Location Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20"
            >
              <div className="p-2 rounded-lg bg-primary/10">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold">Addis Ababa, Ethiopia</div>
                <div className="text-sm text-muted-foreground">CMC Area</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Content - Highlights Grid */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            {highlights.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  {item.label}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
