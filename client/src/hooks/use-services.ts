import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertService } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useServices(barberId: number | undefined) {
  return useQuery({
    queryKey: [api.services.list.path, barberId],
    queryFn: async () => {
      if (!barberId) return [];
      const url = buildUrl(api.services.list.path, { barberId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch services");
      return api.services.list.responses[200].parse(await res.json());
    },
    enabled: !!barberId,
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertService) => {
      const res = await fetch(api.services.create.path, {
        method: api.services.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create service");
      return api.services.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.services.list.path, data.barberId] 
      });
      toast({ title: "Service created", description: `${data.name} added to your menu.` });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create service.", variant: "destructive" });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertService>) => {
      const url = buildUrl(api.services.update.path, { id });
      const res = await fetch(url, {
        method: api.services.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update service");
      return api.services.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.services.list.path, data.barberId] 
      });
      toast({ title: "Service updated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not update service.", variant: "destructive" });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, barberId }: { id: number; barberId: number }) => {
      const url = buildUrl(api.services.delete.path, { id });
      const res = await fetch(url, {
        method: api.services.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete service");
      return { id, barberId };
    },
    onSuccess: ({ barberId }) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.services.list.path, barberId] 
      });
      toast({ title: "Service deleted" });
    },
  });
}
