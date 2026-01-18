import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { BlogPost } from "@/types/database";

// Query keys
export const blogKeys = {
  all: ["blog"] as const,
  lists: () => [...blogKeys.all, "list"] as const,
  published: () => [...blogKeys.lists(), "published"] as const,
  admin: () => [...blogKeys.lists(), "admin"] as const,
  details: () => [...blogKeys.all, "detail"] as const,
  detail: (slug: string) => [...blogKeys.details(), slug] as const,
};

// Fetch published blog posts
export function usePublishedPosts() {
  const supabase = createClient();

  return useQuery({
    queryKey: blogKeys.published(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as BlogPost[];
    },
  });
}

// Fetch all blog posts (admin)
export function useAllPosts() {
  const supabase = createClient();

  return useQuery({
    queryKey: blogKeys.admin(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as BlogPost[];
    },
  });
}

// Fetch single blog post by slug
export function useBlogPost(slug: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: blogKeys.detail(slug),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;
      return data as BlogPost;
    },
    enabled: !!slug,
  });
}

// Create blog post mutation
export function useCreatePost() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const supabase = createClient();

  return useMutation({
    mutationFn: async (postData: {
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      category: string;
      tags: string[];
      readTime: string;
      isPublished: boolean;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("blog_posts")
        .insert({
          author_id: user.id,
          title: postData.title,
          slug: postData.slug,
          excerpt: postData.excerpt,
          content: postData.content,
          category: postData.category,
          tags: postData.tags,
          read_time: postData.readTime,
          is_published: postData.isPublished,
          published_at: postData.isPublished ? new Date().toISOString() : null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: blogKeys.all });
    },
  });
}

// Update blog post mutation
export function useUpdatePost() {
  const queryClient = useQueryClient();
  const supabase = createClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...postData
    }: {
      id: string;
      title?: string;
      slug?: string;
      excerpt?: string;
      content?: string;
      category?: string;
      tags?: string[];
      readTime?: string;
      isPublished?: boolean;
    }) => {
      const updateData: any = {
        updated_at: new Date().toISOString(),
      };

      if (postData.title) updateData.title = postData.title;
      if (postData.slug) updateData.slug = postData.slug;
      if (postData.excerpt) updateData.excerpt = postData.excerpt;
      if (postData.content) updateData.content = postData.content;
      if (postData.category) updateData.category = postData.category;
      if (postData.tags) updateData.tags = postData.tags;
      if (postData.readTime) updateData.read_time = postData.readTime;
      if (postData.isPublished !== undefined) {
        updateData.is_published = postData.isPublished;
        if (postData.isPublished) {
          updateData.published_at = new Date().toISOString();
        }
      }

      const { data, error } = await supabase
        .from("blog_posts")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: blogKeys.all });
      if (data?.slug) {
        queryClient.invalidateQueries({ queryKey: blogKeys.detail(data.slug) });
      }
    },
  });
}

// Delete blog post mutation
export function useDeletePost() {
  const queryClient = useQueryClient();
  const supabase = createClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("blog_posts")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: blogKeys.all });
    },
  });
}
