import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertSchedule } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useSchedule(barberId: number | undefined) {
  return useQuery({
    queryKey: [api.schedule.get.path, barberId],
    queryFn: async () => {
      if (!barberId) return [];
      const url = buildUrl(api.schedule.get.path, { barberId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch schedule");
      return api.schedule.get.responses[200].parse(await res.json());
    },
    enabled: !!barberId,
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (schedules: InsertSchedule[]) => {
      const res = await fetch(api.schedule.update.path, {
        method: api.schedule.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schedules),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update schedule");
      return api.schedule.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      if (data.length > 0) {
        queryClient.invalidateQueries({ 
          queryKey: [api.schedule.get.path, data[0].barberId] 
        });
      }
      toast({ title: "Schedule updated", description: "Your availability has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not update schedule.", variant: "destructive" });
    },
  });
}

export function useAvailability(barberId: number | null, date: string, serviceId: number | null) {
  return useQuery({
    queryKey: [api.availability.list.path, barberId, date, serviceId],
    queryFn: async () => {
      if (!barberId || !date || !serviceId) return [];
      
      const url = buildUrl(api.availability.list.path, { barberId });
      const params = new URLSearchParams({ date, serviceId: serviceId.toString() });
      
      const res = await fetch(`${url}?${params}`);
      if (!res.ok) throw new Error("Failed to fetch slots");
      
      return api.availability.list.responses[200].parse(await res.json());
    },
    enabled: !!barberId && !!date && !!serviceId,
  });
}
