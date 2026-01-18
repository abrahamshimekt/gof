"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin,
  Users,
  Target,
  Award,
  Globe,
  Rocket,
  Heart,
  Shield,
} from "lucide-react";

const stats = [
  { value: "50+", label: "Projects Delivered" },
  { value: "40+", label: "Happy Clients" },
  { value: "5+", label: "Years Experience" },
  { value: "99%", label: "Client Satisfaction" },
];

const values = [
  {
    icon: Target,
    title: "Excellence",
    description:
      "We strive for excellence in every project, delivering solutions that exceed expectations.",
  },
  {
    icon: Heart,
    title: "Client Focus",
    description:
      "Your success is our success. We put our clients at the center of everything we do.",
  },
  {
    icon: Rocket,
    title: "Innovation",
    description:
      "We embrace cutting-edge technologies and innovative approaches to solve complex problems.",
  },
  {
    icon: Shield,
    title: "Integrity",
    description:
      "Honesty and transparency guide all our interactions and business practices.",
  },
];

const team = [
  {
    name: "Dawit Alemayehu",
    role: "Founder & CEO",
    initials: "DA",
  },
  {
    name: "Hanna Bekele",
    role: "Lead Developer",
    initials: "HB",
  },
  {
    name: "Yonas Tesfaye",
    role: "Mobile Specialist",
    initials: "YT",
  },
  {
    name: "Sara Mulugeta",
    role: "AI/ML Engineer",
    initials: "SM",
  },
  {
    name: "Abel Girma",
    role: "Data Specialist",
    initials: "AG",
  },
  {
    name: "Meron Haile",
    role: "Project Manager",
    initials: "MH",
  },
];

export default function AboutPage() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div className="min-h-screen pt-24 pb-20">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient opacity-50" />
        <div className="absolute inset-0 grid-pattern opacity-30" />

        <div className="container relative mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge
              variant="secondary"
              className="mb-4 px-3 py-1 border border-primary/20"
            >
              <Award className="w-3 h-3 mr-1" />
              About gof IT Solutions
            </Badge>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Building Digital{" "}
              <span className="gradient-text">Excellence</span> in Ethiopia
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              We are a passionate team of developers, designers, and digital
              innovators dedicated to helping businesses thrive in the digital age.
            </p>

            {/* Location Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="p-2 rounded-lg bg-primary/10">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <div className="font-semibold">Addis Ababa, Ethiopia</div>
                <div className="text-sm text-muted-foreground">CMC Area</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Our <span className="gradient-text">Story</span>
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Founded in Addis Ababa, gof IT Solutions started with a simple
                  mission: to bridge the digital gap and provide world-class IT
                  services to businesses in Ethiopia and beyond.
                </p>
                <p>
                  What began as a small team of passionate developers has grown
                  into a full-service IT solutions company, serving clients from
                  startups to enterprises across various industries.
                </p>
                <p>
                  Today, we continue to push boundaries, embracing new technologies
                  and methodologies to deliver innovative solutions that drive real
                  business results.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <div className="text-center p-8">
                  <Globe className="w-24 h-24 text-primary/50 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Global Standards</h3>
                  <p className="text-muted-foreground">
                    Local expertise meets international best practices
                  </p>
                </div>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-2xl -z-10" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/10 rounded-2xl -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our <span className="gradient-text">Values</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-4">
                      <value.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section ref={ref} className="py-20">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Meet Our <span className="gradient-text">Team</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              The talented individuals behind gof IT Solutions
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="relative mb-4 mx-auto">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto group-hover:from-primary/30 group-hover:to-accent/30 transition-colors">
                    <span className="text-xl md:text-2xl font-bold text-primary">
                      {member.initials}
                    </span>
                  </div>
                </div>
                <h3 className="font-semibold text-sm md:text-base">
                  {member.name}
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground">
                  {member.role}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
