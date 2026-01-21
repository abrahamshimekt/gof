import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Profile } from "@/types/database";

// Query keys
export const profileKeys = {
  all: ["profile"] as const,
  lists: () => [...profileKeys.all, "list"] as const,
  clients: () => [...profileKeys.lists(), "clients"] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
};

// Fetch user profile
export function useProfile() {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const supabase = createClient();

  return useQuery({
    queryKey: profileKeys.detail(user?.id || ""),
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      return data as Profile;
    },
    enabled: !!user,
    initialData: profile || undefined,
  });
}

// Update profile mutation
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const fetchProfile = useAuthStore((state) => state.fetchProfile);
  const supabase = createClient();

  return useMutation({
    mutationFn: async (profileData: {
      fullName: string;
      phone?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: profileData.fullName,
          phone: profileData.phone || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      // Update the global auth store
      const user = useAuthStore.getState().user;
      if (user) {
        await fetchProfile(user);
      }
    },
  });
}

// Fetch all clients (admin only)
export function useAllClients() {
  const supabase = createClient();

  return useQuery({
    queryKey: profileKeys.clients(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "client")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Profile[];
    },
  });
}

// Fetch all profiles (admin only)
export function useAllProfiles() {
  const supabase = createClient();

  return useQuery({
    queryKey: profileKeys.lists(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Profile[];
    },
  });
}

// Fetch single profile by ID
export function useProfileById(userId: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data as Profile;
    },
    enabled: !!userId,
  });
}
