/**
 * React Query hooks for products
 */
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import {
  productService,
  ProductQuery,
  Product,
  ProductsResponse,
} from "@/lib/services/productService";

/**
 * Hook to fetch products with filters and pagination
 */
export function useProducts(
  query: ProductQuery = {},
  options?: Omit<UseQueryOptions<ProductsResponse>, "queryKey" | "queryFn">
) {
  return useQuery<ProductsResponse>({
    queryKey: ["products", query],
    queryFn: () => productService.getProducts(query),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
}

/**
 * Hook to fetch products by gender
 */
export function useProductsByGender(
  gender: string,
  options?: Omit<UseQueryOptions<Product[]>, "queryKey" | "queryFn">
) {
  return useQuery<Product[]>({
    queryKey: ["products", "gender", gender],
    queryFn: () => productService.getProductsByGender(gender),
    enabled: !!gender,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to fetch products by category
 */
export function useProductsByCategory(
  genderId: string,
  categoryId?: string,
  subCategoryId?: string,
  options?: Omit<UseQueryOptions<ProductsResponse>, "queryKey" | "queryFn">
) {
  return useQuery<ProductsResponse>({
    queryKey: ["products", "category", genderId, categoryId, subCategoryId],
    queryFn: () =>
      productService.getProductsByCategory(genderId, categoryId, subCategoryId),
    enabled: !!genderId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to fetch products by brand
 */
export function useProductsByBrand(
  genderId: string,
  brandId: string,
  categoryId?: string,
  subCategoryId?: string,
  options?: Omit<UseQueryOptions<ProductsResponse>, "queryKey" | "queryFn">
) {
  return useQuery<ProductsResponse>({
    queryKey: [
      "products",
      "brand",
      genderId,
      brandId,
      categoryId,
      subCategoryId,
    ],
    queryFn: () =>
      productService.getProductsByBrand(
        genderId,
        brandId,
        categoryId,
        subCategoryId
      ),
    enabled: !!genderId && !!brandId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to fetch products by designer/category name
 */
export function useProductsByDesigner(
  categoryName: string,
  options?: Omit<UseQueryOptions<ProductsResponse>, "queryKey" | "queryFn">
) {
  return useQuery<ProductsResponse>({
    queryKey: ["products", "designer", categoryName],
    queryFn: () => productService.getProductsByDesigner(categoryName),
    enabled: !!categoryName,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...options,
  });
}

/**
 * Hook to fetch related products
 */
export function useRelatedProducts(
  productId: string,
  categoryIds: string[],
  limit: number = 8,
  options?: Omit<UseQueryOptions<Product[]>, "queryKey" | "queryFn">
) {
  return useQuery<Product[]>({
    queryKey: ["products", "related", productId, categoryIds],
    queryFn: () => productService.getRelatedProducts(productId, categoryIds, limit),
    enabled: !!productId && categoryIds.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...options,
  });
}

