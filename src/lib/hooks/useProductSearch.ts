/**
 * React Query hooks for product search
 */
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import {
  productService,
  ProductsResponse,
} from "@/lib/services/productService";

/**
 * Hook to search products by title query
 */
export function useProductSearch(
  titleQuery: string,
  genderId?: string,
  page?: number,
  limit?: number,
  options?: Omit<UseQueryOptions<ProductsResponse>, "queryKey" | "queryFn">
) {
  return useQuery<ProductsResponse>({
    queryKey: ["products", "search", titleQuery, genderId, page, limit],
    queryFn: () =>
      productService.searchProducts(titleQuery, genderId, page, limit),
    enabled: !!titleQuery && titleQuery.trim().length > 0,
    staleTime: 3 * 60 * 1000, // 3 minutes (shorter for search)
    gcTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

