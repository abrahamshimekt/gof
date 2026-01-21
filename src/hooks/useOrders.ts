import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { Order, OrderStatus } from "@/types/database";

// Query keys
export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (userId: string) => [...orderKeys.lists(), userId] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  admin: () => [...orderKeys.all, "admin"] as const,
};

// Fetch user orders
export function useUserOrders() {
  const user = useAuthStore((state) => state.user);
  const supabase = createClient();

  return useQuery({
    queryKey: orderKeys.list(user?.id || ""),
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });
}

// Fetch all orders (admin)
export function useAllOrders() {
  const supabase = createClient();

  return useQuery({
    queryKey: orderKeys.admin(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
  });
}

// Create order mutation - OPTIMIZED
export function useCreateOrder() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const supabase = createClient();

  return useMutation({
    mutationFn: async (orderData: {
      fullName: string;
      email: string;
      phone: string;
      serviceType: string;
      projectDescription: string;
      budget?: string;
      timeline?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");

      // Don't wait for .select() - just insert and return
      const { error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          full_name: orderData.fullName,
          email: orderData.email,
          phone: orderData.phone,
          service_type: orderData.serviceType,
          project_description: orderData.projectDescription,
          budget: orderData.budget || null,
          timeline: orderData.timeline || null,
          status: "pending" as OrderStatus,
        });

      if (error) throw error;
      return { success: true };
    },
    // Optimistic update - immediately add to cache
    onMutate: async (newOrder) => {
      if (!user) return;

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: orderKeys.list(user.id) });

      // Snapshot previous value
      const previousOrders = queryClient.getQueryData<Order[]>(orderKeys.list(user.id));

      // Optimistically update cache
      const optimisticOrder: Order = {
        id: `temp-${Date.now()}`,
        user_id: user.id,
        full_name: newOrder.fullName,
        email: newOrder.email,
        phone: newOrder.phone,
        service_type: newOrder.serviceType,
        project_description: newOrder.projectDescription,
        budget: newOrder.budget || null,
        timeline: newOrder.timeline || null,
        status: "pending",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueryData<Order[]>(orderKeys.list(user.id), (old) => 
        [optimisticOrder, ...(old || [])]
      );

      return { previousOrders };
    },
    // On error, rollback
    onError: (err, newOrder, context) => {
      if (context?.previousOrders && user) {
        queryClient.setQueryData(orderKeys.list(user.id), context.previousOrders);
      }
    },
    // Always refetch in background after success/error
    onSettled: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: orderKeys.list(user.id) });
      }
    },
  });
}

// Update order status mutation (admin) - OPTIMIZED
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  const supabase = createClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const { error } = await supabase
        .from("orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", orderId);

      if (error) throw error;
      return { orderId, status };
    },
    // Optimistic update
    onMutate: async ({ orderId, status }) => {
      await queryClient.cancelQueries({ queryKey: orderKeys.admin() });

      const previousOrders = queryClient.getQueryData<Order[]>(orderKeys.admin());

      queryClient.setQueryData<Order[]>(orderKeys.admin(), (old) =>
        old?.map((order) =>
          order.id === orderId
            ? { ...order, status, updated_at: new Date().toISOString() }
            : order
        )
      );

      return { previousOrders };
    },
    onError: (err, variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(orderKeys.admin(), context.previousOrders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

// Create order for a client (admin only)
export function useCreateOrderForClient() {
  const queryClient = useQueryClient();
  const supabase = createClient();

  return useMutation({
    mutationFn: async (orderData: {
      userId: string;
      fullName: string;
      email: string;
      phone: string;
      serviceType: string;
      projectDescription: string;
      budget?: string;
      timeline?: string;
      status?: OrderStatus;
    }) => {
      const { data, error } = await supabase
        .from("orders")
        .insert({
          user_id: orderData.userId,
          full_name: orderData.fullName,
          email: orderData.email,
          phone: orderData.phone,
          service_type: orderData.serviceType,
          project_description: orderData.projectDescription,
          budget: orderData.budget || null,
          timeline: orderData.timeline || null,
          status: orderData.status || "pending" as OrderStatus,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

// Get orders for a specific user (admin)
export function useOrdersByUserId(userId: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: [...orderKeys.list(userId), "admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!userId,
  });
}
