import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Deal } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface DealsFilters {
  platform?: string;
  search?: string;
}

interface Stats {
  totalDeals: number;
  humbleBundleCount: number;
  fanaticalCount: number;
  expiringSoonCount: number;
  newDealsCount: number;
  totalSavings: number;
  lastUpdated: string;
}

export function useDeals(filters: DealsFilters = {}) {
  const queryParams = new URLSearchParams();
  if (filters.platform) queryParams.append('platform', filters.platform);
  if (filters.search) queryParams.append('search', filters.search);
  
  const queryString = queryParams.toString();
  const endpoint = queryString ? `/api/deals?${queryString}` : '/api/deals';
  
  return useQuery<Deal[]>({
    queryKey: ['/api/deals', filters],
    queryFn: () => fetch(endpoint).then(res => res.json()),
  });
}

export function useDeal(id: string) {
  return useQuery<Deal>({
    queryKey: ['/api/deals', id],
    enabled: !!id,
  });
}

export function useStats() {
  return useQuery<Stats>({
    queryKey: ['/api/stats'],
    refetchInterval: 60000, // Refetch every minute
  });
}

export function useExpiringSoonDeals(hours: number = 72) {
  return useQuery<Deal[]>({
    queryKey: ['/api/deals/expiring/soon', hours],
  });
}

export function useRefreshDeals() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => apiRequest('POST', '/api/deals/refresh'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/deals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
  });
}
