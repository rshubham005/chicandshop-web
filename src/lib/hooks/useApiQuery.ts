/**
 * Custom React Query Hook Wrapper
 * Standardizes API queries with error handling and loading states
 */
import { useQuery, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { AxiosError } from "axios";

export interface ApiQueryOptions<TData = any, TError = AxiosError> {
  endpoint: string;
  enabled?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
}

export function useApiQuery<TData = any>(
  options: ApiQueryOptions<TData> & Omit<UseQueryOptions<TData>, "queryFn" | "queryKey">
): UseQueryResult<TData, AxiosError> {
  const {
    endpoint,
    enabled = true,
    staleTime,
    refetchOnWindowFocus = false,
    onSuccess,
    onError,
    ...queryOptions
  } = options;

  return useQuery<TData, AxiosError>({
    queryKey: [endpoint],
    queryFn: async () => {
      const response = await apiClient.get<TData>(endpoint);
      return response.data;
    },
    enabled,
    staleTime,
    refetchOnWindowFocus,
    onSuccess,
    onError,
    ...queryOptions,
  });
}

