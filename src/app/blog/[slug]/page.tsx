"use client";

import { use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useBlogPost } from "@/hooks/useBlogPosts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Clock,
  ArrowLeft,
  Share2,
  User,
  Loader2,
  FileText,
} from "lucide-react";

// Sample blog post data (fallback for static content)
const samplePosts: { [key: string]: typeof samplePost } = {
  "nextjs-14-features-guide": {
    title: "Next.js 14: A Complete Guide to the Latest Features",
    excerpt:
      "Explore the exciting new features in Next.js 14, including improved performance, server actions, and more.",
    category: "Web Development",
    author: "Dawit Alemayehu",
    date: "2024-01-15",
    readTime: "8 min read",
    tags: ["Next.js", "React", "Web Development"],
    content: `
## Introduction

Next.js 14 brings a host of exciting new features and improvements that make building web applications faster and more efficient than ever. In this comprehensive guide, we'll explore all the major updates and how you can leverage them in your projects.

## Key Features

### 1. Server Actions (Stable)

Server Actions are now stable in Next.js 14, allowing you to run server-side code directly from your components without creating API routes.

### 2. Partial Prerendering (Preview)

This experimental feature combines static and dynamic content in a single route, providing the best of both worlds for performance and interactivity.

### 3. Improved Metadata API

The Metadata API has been enhanced to make SEO optimization even easier, with better support for Open Graph and Twitter cards.

## Performance Improvements

Next.js 14 includes significant performance improvements:

- Faster local development with Turbopack
- Reduced JavaScript bundle sizes
- Improved caching strategies
- Better image optimization

## Migration Guide

Upgrading to Next.js 14 is straightforward for most projects:

1. Update your dependencies
2. Review breaking changes
3. Test your application
4. Deploy with confidence

## Conclusion

Next.js 14 represents a significant step forward for the framework, with improvements across performance, developer experience, and new features. Whether you're starting a new project or upgrading an existing one, Next.js 14 has something to offer.
    `,
  },
  "mobile-app-development-trends-2024": {
    title: "Top Mobile App Development Trends in 2024",
    excerpt:
      "Stay ahead of the curve with these emerging mobile app development trends that are shaping the industry.",
    category: "Mobile Apps",
    author: "Samuel Tadesse",
    date: "2024-01-10",
    readTime: "6 min read",
    tags: ["Mobile", "React Native", "Flutter"],
    content: `
## The Mobile Landscape in 2024

The mobile app development landscape continues to evolve rapidly. Here are the key trends shaping the industry this year.

## Cross-Platform Development

React Native and Flutter continue to dominate, offering near-native performance with single codebase development.

## AI Integration

Machine learning models are becoming more accessible for mobile apps, enabling smarter user experiences.

## 5G Optimization

With 5G becoming mainstream, apps are being optimized for faster speeds and lower latency.
    `,
  },
  "ai-transforming-business-ethiopia": {
    title: "How AI is Transforming Businesses in Ethiopia",
    excerpt:
      "Discover how artificial intelligence is revolutionizing industries and creating new opportunities in Ethiopia.",
    category: "AI & ML",
    author: "Hana Getachew",
    date: "2024-01-05",
    readTime: "10 min read",
    tags: ["AI", "Machine Learning", "Ethiopia"],
    content: `
## AI Revolution in East Africa

Ethiopia is experiencing a digital transformation, with AI at the forefront of innovation.

## Key Sectors

### Agriculture

AI-powered solutions are helping farmers optimize crop yields and predict weather patterns.

### Financial Services

Machine learning is improving fraud detection and enabling mobile banking innovations.

### Healthcare

AI diagnostics are making healthcare more accessible across the country.

## The Future

With growing tech talent and government support, Ethiopia is positioned to become a hub for AI innovation in Africa.
    `,
  },
  "responsive-web-design-best-practices": {
    title: "Responsive Web Design: Best Practices for 2024",
    excerpt:
      "Learn the essential techniques for creating websites that look great on all devices and screen sizes.",
    category: "Web Development",
    author: "Yonas Bekele",
    date: "2024-01-01",
    readTime: "7 min read",
    tags: ["CSS", "Design", "Responsive"],
    content: `
## Mobile-First Design

Start with mobile layouts and progressively enhance for larger screens.

## Flexible Grids

Use CSS Grid and Flexbox for layouts that adapt naturally to any screen size.

## Responsive Images

Optimize images for different devices to improve performance and user experience.

## Testing Across Devices

Regular testing on real devices ensures consistent experiences for all users.
    `,
  },
};

const samplePost = {
  title: "Sample Blog Post",
  excerpt: "This is a sample blog post.",
  category: "General",
  author: "gof IT Team",
  date: "2024-01-01",
  readTime: "5 min read",
  tags: ["General"],
  content: "Content coming soon...",
};

const relatedPosts = [
  {
    slug: "responsive-web-design-best-practices",
    title: "Responsive Web Design: Best Practices for 2024",
    category: "Web Development",
  },
  {
    slug: "mobile-app-development-trends-2024",
    title: "Top Mobile App Development Trends in 2024",
    category: "Mobile Apps",
  },
  {
    slug: "ai-transforming-business-ethiopia",
    title: "How AI is Transforming Businesses in Ethiopia",
    category: "AI & ML",
  },
];

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  
  // Use TanStack Query for fetching post
  const { data: dbPost, isLoading } = useBlogPost(slug);
  
  // Use database post if available, otherwise fallback to static content
  const staticPost = samplePosts[slug] || samplePost;
  const post = dbPost ? {
    title: dbPost.title,
    excerpt: dbPost.excerpt,
    category: dbPost.category,
    author: "gof IT Team",
    date: dbPost.published_at || dbPost.created_at,
    readTime: dbPost.read_time,
    tags: dbPost.tags,
    content: dbPost.content,
  } : staticPost;

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      {/* Hero */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient opacity-50" />

        <div className="container relative mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            {/* Back Button */}
            <Link href="/blog">
              <Button variant="ghost" className="mb-6 -ml-2">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Blog
              </Button>
            </Link>

            {/* Category */}
            <Badge variant="secondary" className="mb-4">
              {post.category}
            </Badge>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              {post.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-8">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {post.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(post.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.readTime}
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-3"
            >
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-8 md:p-12">
                  {/* Featured Image Placeholder */}
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center mb-8">
                    <FileText className="w-16 h-16 text-primary/50" />
                  </div>

                  {/* Article Content */}
                  <div className="prose prose-lg dark:prose-invert max-w-none">
                    {post.content.split("\n").map((paragraph, index) => {
                      if (paragraph.startsWith("## ")) {
                        return (
                          <h2 key={index} className="text-2xl font-bold mt-8 mb-4">
                            {paragraph.replace("## ", "")}
                          </h2>
                        );
                      }
                      if (paragraph.startsWith("### ")) {
                        return (
                          <h3 key={index} className="text-xl font-semibold mt-6 mb-3">
                            {paragraph.replace("### ", "")}
                          </h3>
                        );
                      }
                      if (paragraph.startsWith("```")) {
                        return null;
                      }
                      if (paragraph.trim() === "") {
                        return null;
                      }
                      if (paragraph.startsWith("- ")) {
                        return (
                          <li key={index} className="ml-4 text-muted-foreground">
                            {paragraph.replace("- ", "")}
                          </li>
                        );
                      }
                      if (paragraph.match(/^\d+\./)) {
                        return (
                          <li key={index} className="ml-4 text-muted-foreground">
                            {paragraph.replace(/^\d+\.\s/, "")}
                          </li>
                        );
                      }
                      return (
                        <p key={index} className="text-muted-foreground mb-4">
                          {paragraph}
                        </p>
                      );
                    })}
                  </div>

                  <Separator className="my-8" />

                  {/* Share */}
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-2">
                      <Share2 className="w-4 h-4" />
                      Share this article
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        Twitter
                      </Button>
                      <Button variant="outline" size="sm">
                        LinkedIn
                      </Button>
                      <Button variant="outline" size="sm">
                        Facebook
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.article>

            {/* Sidebar */}
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="lg:col-span-1"
            >
              <div className="sticky top-24 space-y-6">
                {/* Author Card */}
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">About the Author</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="font-bold text-primary">
                          {post.author
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold">{post.author}</div>
                        <div className="text-sm text-muted-foreground">
                          gof IT Solutions
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Expert in {post.category.toLowerCase()} with years of experience
                      building digital solutions.
                    </p>
                  </CardContent>
                </Card>

                {/* Related Posts */}
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Related Posts</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {relatedPosts
                      .filter((p) => p.slug !== slug)
                      .slice(0, 3)
                      .map((relatedPost) => (
                        <Link
                          key={relatedPost.slug}
                          href={`/blog/${relatedPost.slug}`}
                          className="block group"
                        >
                          <h4 className="font-medium text-sm group-hover:text-primary transition-colors line-clamp-2">
                            {relatedPost.title}
                          </h4>
                          <Badge variant="secondary" className="mt-1 text-xs">
                            {relatedPost.category}
                          </Badge>
                        </Link>
                      ))}
                  </CardContent>
                </Card>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>
    </div>
  );
}
