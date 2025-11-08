/**
 * Custom React Query Mutation Hook
 * Standardizes API mutations (POST, PUT, DELETE) with error handling
 */
import {
  useMutation,
  UseMutationOptions,
  UseMutationResult,
  useQueryClient,
} from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { AxiosError } from "axios";

export interface ApiMutationOptions<TData = any, TVariables = any, TContext = unknown> {
  endpoint: string;
  method?: "POST" | "PUT" | "DELETE" | "PATCH";
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: AxiosError, variables: TVariables) => void;
  invalidateQueries?: string[];
  optimisticUpdate?: {
    queryKey: string[];
    updater: (old: any, variables: TVariables) => any;
  };
}

export function useApiMutation<TData = any, TVariables = any>(
  options: ApiMutationOptions<TData, TVariables> & Omit<UseMutationOptions<TData, AxiosError, TVariables>, "mutationFn">
): UseMutationResult<TData, AxiosError, TVariables> {
  const {
    endpoint,
    method = "POST",
    onSuccess,
    onError,
    invalidateQueries = [],
    optimisticUpdate,
    ...mutationOptions
  } = options;

  const queryClient = useQueryClient();

  return useMutation<TData, AxiosError, TVariables>({
    mutationFn: async (variables: TVariables) => {
      let response;
      switch (method) {
        case "POST":
          response = await apiClient.post<TData>(endpoint, variables);
          break;
        case "PUT":
          response = await apiClient.put<TData>(endpoint, variables);
          break;
        case "PATCH":
          response = await apiClient.patch<TData>(endpoint, variables);
          break;
        case "DELETE":
          response = await apiClient.delete<TData>(endpoint);
          break;
        default:
          throw new Error(`Unsupported HTTP method: ${method}`);
      }
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate related queries
      invalidateQueries.forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey: [queryKey] });
      });

      // Call custom onSuccess
      if (onSuccess) {
        onSuccess(data, variables);
      }
    },
    onError: (error, variables) => {
      // Revert optimistic update if it exists
      if (optimisticUpdate) {
        queryClient.setQueryData(optimisticUpdate.queryKey, (old: any) => {
          // Revert to previous state
          return queryClient.getQueryData(optimisticUpdate.queryKey);
        });
      }

      // Call custom onError
      if (onError) {
        onError(error, variables);
      }
    },
    onMutate: optimisticUpdate
      ? async (variables: TVariables) => {
          // Cancel outgoing refetches
          await queryClient.cancelQueries({ queryKey: optimisticUpdate.queryKey });

          // Snapshot previous value
          const previousValue = queryClient.getQueryData(optimisticUpdate.queryKey);

          // Optimistically update
          queryClient.setQueryData(optimisticUpdate.queryKey, (old: any) =>
            optimisticUpdate.updater(old, variables)
          );

          // Return context for rollback
          return { previousValue } as TContext;
        }
      : undefined,
    ...mutationOptions,
  });
}

