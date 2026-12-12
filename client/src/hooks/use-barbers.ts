import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useBarbers() {
  return useQuery({
    queryKey: [api.barbers.list.path],
    queryFn: async () => {
      const res = await fetch(api.barbers.list.path);
      if (!res.ok) throw new Error("Failed to fetch barbers");
      return api.barbers.list.responses[200].parse(await res.json());
    },
  });
}

export function useBarber(id: number | null) {
  return useQuery({
    queryKey: [api.barbers.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.barbers.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch barber");
      return api.barbers.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}
