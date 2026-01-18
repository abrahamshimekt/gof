"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { usePublishedPosts } from "@/hooks/useBlogPosts";
import { BlogPost } from "@/types/database";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  Clock,
  ArrowRight,
  Search,
  Tag,
  Loader2,
  FileText,
} from "lucide-react";

const categories = [
  "All",
  "Web Development",
  "Mobile Apps",
  "AI & ML",
  "Tech News",
  "Tutorials",
  "Case Studies",
];

// Fallback static posts for when database is empty
const staticPosts: BlogPost[] = [
  {
    id: "1",
    author_id: "",
    slug: "nextjs-14-features-guide",
    title: "Next.js 14: A Complete Guide to the Latest Features",
    excerpt:
      "Explore the exciting new features in Next.js 14, including improved performance, server actions, and more.",
    content: "",
    category: "Web Development",
    created_at: "2024-01-15",
    updated_at: "2024-01-15",
    read_time: "8 min read",
    tags: ["Next.js", "React", "Web Development"],
    is_published: true,
    published_at: "2024-01-15",
  },
  {
    id: "2",
    author_id: "",
    slug: "mobile-app-development-trends-2024",
    title: "Top Mobile App Development Trends in 2024",
    excerpt:
      "Stay ahead of the curve with these emerging mobile app development trends that are shaping the industry.",
    content: "",
    category: "Mobile Apps",
    created_at: "2024-01-10",
    updated_at: "2024-01-10",
    read_time: "6 min read",
    tags: ["Mobile", "React Native", "Flutter"],
    is_published: true,
    published_at: "2024-01-10",
  },
  {
    id: "3",
    author_id: "",
    slug: "ai-transforming-business-ethiopia",
    title: "How AI is Transforming Businesses in Ethiopia",
    excerpt:
      "Discover how artificial intelligence is revolutionizing industries and creating new opportunities in Ethiopia.",
    content: "",
    category: "AI & ML",
    created_at: "2024-01-05",
    updated_at: "2024-01-05",
    read_time: "10 min read",
    tags: ["AI", "Machine Learning", "Ethiopia"],
    is_published: true,
    published_at: "2024-01-05",
  },
  {
    id: "4",
    author_id: "",
    slug: "responsive-web-design-best-practices",
    title: "Responsive Web Design: Best Practices for 2024",
    excerpt:
      "Learn the essential techniques for creating websites that look great on all devices and screen sizes.",
    content: "",
    category: "Web Development",
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
    read_time: "7 min read",
    tags: ["CSS", "Design", "Responsive"],
    is_published: true,
    published_at: "2024-01-01",
  },
];

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Use TanStack Query for fetching posts
  const { data: posts = [], isLoading } = usePublishedPosts();

  // Use static posts if no posts from database
  const displayPosts = posts.length > 0 ? posts : staticPosts;

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    const counts: { [key: string]: number } = { All: displayPosts.length };
    displayPosts.forEach((post) => {
      counts[post.category] = (counts[post.category] || 0) + 1;
    });
    return counts;
  }, [displayPosts]);

  // Filter posts
  const filteredPosts = useMemo(() => {
    return displayPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory;
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [displayPosts, selectedCategory, searchQuery]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient opacity-50" />

        <div className="container relative mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Our <span className="gradient-text">Blog</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Insights, tips, and news from the world of technology and digital
              innovation.
            </p>

            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search articles..."
                className="pl-10 bg-card/50 backdrop-blur-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:w-64 flex-shrink-0"
            >
              <div className="sticky top-24">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Categories
                </h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                        selectedCategory === category
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <span className="flex items-center justify-between">
                        <span>{category}</span>
                        <Badge variant="secondary" className="text-xs">
                          {categoryCounts[category] || 0}
                        </Badge>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.aside>

            {/* Blog Grid */}
            <div className="flex-1">
              {filteredPosts.length === 0 ? (
                <div className="text-center py-20">
                  <FileText className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    No articles found matching your criteria.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredPosts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Link href={`/blog/${post.slug}`}>
                        <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
                          {/* Image Placeholder */}
                          <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                            <FileText className="w-12 h-12 text-primary/50" />
                          </div>

                          <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="secondary" className="text-xs">
                                {post.category}
                              </Badge>
                            </div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
                              {post.title}
                            </CardTitle>
                            <CardDescription className="line-clamp-2">
                              {post.excerpt}
                            </CardDescription>
                          </CardHeader>

                          <CardContent>
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(post.created_at).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                  })}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {post.read_time}
                                </span>
                              </div>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Load More */}
              {filteredPosts.length > 0 && filteredPosts.length >= 8 && (
                <div className="text-center mt-12">
                  <Button variant="outline" size="lg">
                    Load More Articles
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
