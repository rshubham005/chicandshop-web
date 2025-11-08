/**
 * React Query hooks for single product
 */
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import {
  productService,
  Product,
  ProductStock,
} from "@/lib/services/productService";

/**
 * Hook to fetch single product by ID
 */
export function useProduct(
  productId: string | null | undefined,
  options?: Omit<UseQueryOptions<Product>, "queryKey" | "queryFn">
) {
  return useQuery<Product>({
    queryKey: ["product", productId],
    queryFn: () => productService.getProductById(productId!),
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
}

/**
 * Hook to fetch product stock/variant query
 */
export function useProductQuery(
  productId: string | null | undefined,
  size?: string,
  dimension?: string,
  color?: string,
  metal?: string,
  options?: Omit<UseQueryOptions<ProductStock>, "queryKey" | "queryFn">
) {
  return useQuery<ProductStock>({
    queryKey: [
      "product-query",
      productId,
      size,
      dimension,
      color,
      metal,
    ],
    queryFn: () =>
      productService.getProductQuery(productId!, size, dimension, color, metal),
    enabled: !!productId && (!!size || !!dimension || !!color || !!metal),
    staleTime: 2 * 60 * 1000, // 2 minutes (shorter for variant checks)
    gcTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

