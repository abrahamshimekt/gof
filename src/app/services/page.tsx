"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Globe,
  Smartphone,
  Brain,
  Database,
  ArrowRight,
  Check,
  Zap,
  Layers,
  Code2,
  Cpu,
  PenTool,
  BarChart,
} from "lucide-react";

const services = [
  {
    id: "web",
    icon: Globe,
    title: "Website Development",
    description:
      "Modern, responsive, and SEO-optimized websites tailored to your business needs. From simple landing pages to complex web applications.",
    features: [
      "Custom business websites",
      "Landing pages & microsites",
      "E-commerce solutions",
      "Content Management Systems",
      "SEO optimization",
      "Performance optimization",
      "Responsive design",
      "Maintenance & support",
    ],
    technologies: ["Next.js", "React", "WordPress", "Tailwind CSS", "Node.js"],
    color: "from-teal-600 to-cyan-500",
    bgColor: "bg-teal-500/10",
  },
  {
    id: "mobile",
    icon: Smartphone,
    title: "Mobile App Development",
    description:
      "User-friendly, scalable, and performance-focused mobile applications for Android and iOS platforms.",
    features: [
      "Android development",
      "iOS development",
      "Cross-platform apps",
      "UI/UX design",
      "App Store optimization",
      "Push notifications",
      "API integration",
      "App maintenance",
    ],
    technologies: ["React Native", "Flutter", "Kotlin", "Swift", "Firebase"],
    color: "from-slate-500 to-slate-400",
    bgColor: "bg-purple-500/10",
  },
  {
    id: "ai",
    icon: Brain,
    title: "AI Training",
    description:
      "High-quality data labeling, annotation, and AI/ML model training support for machine learning projects.",
    features: [
      "Data labeling & annotation",
      "Image classification",
      "Text annotation",
      "Audio transcription",
      "Model training support",
      "Quality assurance",
      "Custom datasets",
      "AI consulting",
    ],
    technologies: ["Python", "TensorFlow", "PyTorch", "OpenCV", "Hugging Face"],
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-500/10",
  },
  {
    id: "data",
    icon: Database,
    title: "Data Entry Services",
    description:
      "Accurate, fast, and confidential data entry, cleaning, and management services for businesses of all sizes.",
    features: [
      "Accurate data entry",
      "Data cleaning & validation",
      "Data formatting",
      "Database management",
      "Document digitization",
      "Spreadsheet management",
      "CRM data entry",
      "Confidential handling",
    ],
    technologies: ["Excel", "Google Sheets", "SQL", "Python", "Power BI"],
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
  },
];

const processSteps = [
  {
    icon: PenTool,
    title: "Discovery",
    description: "We understand your requirements, goals, and vision",
  },
  {
    icon: Layers,
    title: "Planning",
    description: "We create a detailed roadmap and project timeline",
  },
  {
    icon: Code2,
    title: "Development",
    description: "We build your solution with best practices",
  },
  {
    icon: Zap,
    title: "Launch",
    description: "We deploy and support your project",
  },
];

export default function ServicesPage() {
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
              <Cpu className="w-3 h-3 mr-1" />
              Our Services
            </Badge>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Comprehensive{" "}
              <span className="gradient-text">Digital Solutions</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground">
              From web and mobile development to AI training and data services,
              we offer end-to-end solutions to help your business succeed.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Detail */}
      <section ref={ref} className="py-20">
        <div className="container mx-auto px-4 md:px-6 space-y-20">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              id={service.id}
              initial={{ opacity: 0, y: 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="scroll-mt-24"
            >
              <div
                className={`grid lg:grid-cols-2 gap-8 lg:gap-12 items-center ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                {/* Content */}
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <div
                    className={`inline-flex p-3 rounded-xl ${service.bgColor} mb-4`}
                  >
                    <service.icon className="w-8 h-8 text-foreground" />
                  </div>

                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
                    {service.title}
                  </h2>

                  <p className="text-lg text-muted-foreground mb-6">
                    {service.description}
                  </p>

                  {/* Technologies */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {service.technologies.map((tech) => (
                      <Badge
                        key={tech}
                        variant="secondary"
                        className="px-3 py-1"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>

                  <Link href="/order">
                    <Button
                      className={`bg-gradient-to-r ${service.color} text-white hover:opacity-90`}
                    >
                      Get Started
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </div>

                {/* Features Card */}
                <Card
                  className={`${
                    index % 2 === 1 ? "lg:order-1" : ""
                  } bg-card/50 backdrop-blur-sm border-border/50`}
                >
                  <CardHeader>
                    <CardTitle>What&apos;s Included</CardTitle>
                    <CardDescription>
                      Key features and deliverables
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {service.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-3 text-sm"
                        >
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Process Section */}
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
              Our <span className="gradient-text">Process</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              A streamlined approach to delivering quality solutions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="absolute -top-3 left-6 bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-4 mt-2">
                      <step.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20"
          >
            <BarChart className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to Transform Your Business?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Let&apos;s discuss your project and find the perfect solution for your needs.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/order">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-primary/80"
                >
                  Order a Project
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline">
                  Contact Us
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
