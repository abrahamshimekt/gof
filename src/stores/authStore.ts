import { create } from "zustand";
import { User, Session } from "@supabase/supabase-js";
import { Profile } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { queryClient } from "@/lib/queryClient";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;

  // Computed
  isAdmin: boolean;
  isAuthenticated: boolean;
  displayName: string;
  displayEmail: string;
  avatarUrl: string | undefined;

  // Actions
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  setSession: (session: Session | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsInitialized: (isInitialized: boolean) => void;
  initialize: () => Promise<void>;
  fetchProfile: (user: User) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  reset: () => void;
}

const getDisplayName = (profile: Profile | null, user: User | null): string => {
  return profile?.full_name || 
    user?.user_metadata?.full_name || 
    user?.user_metadata?.name || 
    "User";
};

const getDisplayEmail = (profile: Profile | null, user: User | null): string => {
  return profile?.email || user?.email || "";
};

const getAvatarUrl = (profile: Profile | null, user: User | null): string | undefined => {
  return profile?.avatar_url || user?.user_metadata?.avatar_url || undefined;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  // State
  user: null,
  profile: null,
  session: null,
  isLoading: true,
  isInitialized: false,

  // Computed getters
  get isAdmin() {
    return get().profile?.role === "admin";
  },
  get isAuthenticated() {
    return !!get().user;
  },
  get displayName() {
    return getDisplayName(get().profile, get().user);
  },
  get displayEmail() {
    return getDisplayEmail(get().profile, get().user);
  },
  get avatarUrl() {
    return getAvatarUrl(get().profile, get().user);
  },

  // Actions
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setSession: (session) => set({ session }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsInitialized: (isInitialized) => set({ isInitialized }),

  initialize: async () => {
    const supabase = createClient();
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      set({ 
        session, 
        user: session?.user ?? null 
      });
      
      if (session?.user) {
        await get().fetchProfile(session.user);
      }
    } catch (error) {
      console.error("Error initializing auth:", error);
    } finally {
      set({ isLoading: false, isInitialized: true });
    }

    // Set up auth listener
    supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event);
      set({ session, user: session?.user ?? null });
      
      if (session?.user) {
        await get().fetchProfile(session.user);
      } else {
        set({ profile: null });
      }
      
      set({ isLoading: false });
    });
  },

  fetchProfile: async (user) => {
    const supabase = createClient();
    
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data && !error) {
        set({ profile: data as Profile });
      } else {
        // Create fallback profile from user metadata
        const fallbackProfile: Profile = {
          id: user.id,
          email: user.email || "",
          full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
          phone: null,
          avatar_url: user.user_metadata?.avatar_url || null,
          role: "client",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        // Try to insert the profile
        await supabase.from("profiles").insert(fallbackProfile);
        set({ profile: fallbackProfile });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      // Use fallback profile
      set({
        profile: {
          id: user.id,
          email: user.email || "",
          full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
          phone: null,
          avatar_url: user.user_metadata?.avatar_url || null,
          role: "client",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      });
    }
  },

  refreshProfile: async () => {
    const user = get().user;
    if (!user) return;
    
    const supabase = createClient();
    
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data && !error) {
        set({ profile: data as Profile });
      }
    } catch (error) {
      console.error("Error refreshing profile:", error);
    }
  },

  signInWithEmail: async (email, password) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  },

  signUpWithEmail: async (email, password, fullName) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (!error && data.user) {
      try {
        await supabase.from("profiles").insert({
          id: data.user.id,
          email,
          full_name: fullName,
          role: "client",
        });
      } catch (err) {
        console.log("Profile will be created on first login");
      }
    }

    return { error };
  },

  signInWithGoogle: async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return { error };
  },

  signOut: async () => {
    const supabase = createClient();
    
    // Sign out from Supabase
    await supabase.auth.signOut();
    
    // Clear all React Query cache
    queryClient.clear();
    
    // Clear Zustand state
    set({ 
      user: null, 
      profile: null, 
      session: null,
      isLoading: false,
      isInitialized: true,
    });
    
    // Clear any localStorage items that might persist
    if (typeof window !== "undefined") {
      // Clear Supabase auth tokens
      const supabaseKeys = Object.keys(localStorage).filter(key => 
        key.startsWith("sb-") || key.includes("supabase")
      );
      supabaseKeys.forEach(key => localStorage.removeItem(key));
    }
  },

  reset: () => {
    set({
      user: null,
      profile: null,
      session: null,
      isLoading: true,
      isInitialized: false,
    });
  },
}));
