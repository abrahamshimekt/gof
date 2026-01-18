import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Review } from "@/types/database";

// Query keys
export const reviewKeys = {
  all: ["reviews"] as const,
  lists: () => [...reviewKeys.all, "list"] as const,
  userReviews: (userId: string) => [...reviewKeys.lists(), "user", userId] as const,
  published: () => [...reviewKeys.lists(), "published"] as const,
  admin: () => [...reviewKeys.all, "admin"] as const,
};

// Fetch user reviews
export function useUserReviews() {
  const user = useAuthStore((state) => state.user);
  const supabase = createClient();

  return useQuery({
    queryKey: reviewKeys.userReviews(user?.id || ""),
    queryFn: async () => {
      if (!user) return {};
      
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user.id);

      if (error) throw error;
      
      const reviewMap: { [key: string]: Review } = {};
      (data as Review[]).forEach((review) => {
        reviewMap[review.order_id] = review;
      });
      return reviewMap;
    },
    enabled: !!user,
  });
}

// Fetch published reviews
export function usePublishedReviews() {
  const supabase = createClient();

  return useQuery({
    queryKey: reviewKeys.published(),
    queryFn: async () => {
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

      if (error) throw error;
      return data;
    },
  });
}

// Fetch all reviews (admin)
export function useAllReviews() {
  const supabase = createClient();

  return useQuery({
    queryKey: reviewKeys.admin(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Review[];
    },
  });
}

// Create review mutation
export function useCreateReview() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const supabase = createClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      rating,
      content,
    }: {
      orderId: string;
      rating: number;
      content: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("reviews")
        .insert({
          user_id: user.id,
          order_id: orderId,
          rating,
          content,
          is_published: true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

// Toggle review publish status (admin)
export function useToggleReviewPublish() {
  const queryClient = useQueryClient();
  const supabase = createClient();

  return useMutation({
    mutationFn: async ({ reviewId, isPublished }: { reviewId: string; isPublished: boolean }) => {
      const { data, error } = await supabase
        .from("reviews")
        .update({ is_published: !isPublished })
        .eq("id", reviewId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}
