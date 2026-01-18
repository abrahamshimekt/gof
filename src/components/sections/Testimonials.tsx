"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Quote } from "lucide-react";

interface ReviewWithProfile {
  id: string;
  rating: number;
  content: string;
  created_at: string;
  profiles: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

// Fallback testimonials when database is empty
const fallbackTestimonials = [
  {
    id: "1",
    name: "Abebe Kebede",
    role: "CEO, TechStart Ethiopia",
    initials: "AK",
    rating: 5,
    content:
      "Professional, fast, and reliable service. gof IT Solutions delivered our e-commerce platform ahead of schedule. Highly recommended for any business looking for quality development.",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    role: "Product Manager, GlobalTech",
    initials: "SJ",
    rating: 5,
    content:
      "Working with gof IT was a great experience. Their AI training team helped us improve our model accuracy by 40%. They truly understand machine learning requirements.",
  },
  {
    id: "3",
    name: "Meron Tadesse",
    role: "Founder, DataDriven Solutions",
    initials: "MT",
    rating: 5,
    content:
      "The mobile app they developed for us exceeded expectations. User-friendly interface, smooth performance, and excellent post-launch support. True professionals!",
  },
  {
    id: "4",
    name: "Daniel Hailu",
    role: "Operations Director, LogiCorp",
    initials: "DH",
    rating: 5,
    content:
      "Their data entry services are incredibly accurate and fast. We've been working with them for over a year and they consistently deliver quality work on time.",
  },
  {
    id: "5",
    name: "Fatima Ahmed",
    role: "Marketing Lead, BrandEthiopia",
    initials: "FA",
    rating: 5,
    content:
      "gof IT transformed our outdated website into a modern, SEO-optimized platform. Our organic traffic increased by 200% within three months. Amazing results!",
  },
  {
    id: "6",
    name: "Michael Chen",
    role: "CTO, InnovateTech",
    initials: "MC",
    rating: 5,
    content:
      "Outstanding technical expertise combined with excellent communication. They kept us informed throughout the project and delivered exactly what we needed.",
  },
];

export function Testimonials() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [reviews, setReviews] = useState<typeof fallbackTestimonials>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select(`
          id,
          rating,
          content,
          created_at,
          profiles (
            full_name,
            avatar_url
          )
        `)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(6);

      if (data && data.length > 0) {
        const formattedReviews = (data as unknown as ReviewWithProfile[]).map((review) => ({
          id: review.id,
          name: review.profiles?.full_name || "Anonymous",
          role: "Verified Client",
          initials: (review.profiles?.full_name || "A")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
          rating: review.rating,
          content: review.content,
          avatar_url: review.profiles?.avatar_url,
        }));
        setReviews(formattedReviews);
      } else {
        setReviews(fallbackTestimonials);
      }
    };

    fetchReviews();
  }, []);

  const displayTestimonials = reviews.length > 0 ? reviews : fallbackTestimonials;

  return (
    <section className="py-20 md:py-32 relative overflow-hidden" id="testimonials">
      {/* Background */}
      <div className="absolute inset-0 bg-muted/30" />
      <div className="absolute inset-0 mesh-gradient opacity-50" />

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
            What Our <span className="gradient-text">Clients Say</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Don&apos;t just take our word for it. Here&apos;s what our clients have to say
            about working with us.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <motion.div
          ref={ref}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {displayTestimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full bg-card/50 backdrop-blur-sm border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                <CardContent className="p-6">
                  {/* Quote Icon */}
                  <Quote className="w-8 h-8 text-primary/20 mb-4" />

                  {/* Rating */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>

                  {/* Content */}
                  <p className="text-muted-foreground mb-6 text-sm md:text-base leading-relaxed">
                    &quot;{testimonial.content}&quot;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={(testimonial as any).avatar_url} alt={testimonial.name} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {testimonial.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold text-foreground">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
