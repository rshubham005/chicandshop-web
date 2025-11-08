/**
 * Product Service
 * Handles product-related API calls
 * Replaces Angular ServerService product methods
 */
import apiClient from "@/lib/api/client";

// Use relative URL for Next.js rewrites (proxies to external API)
// In development/production, rewrites will proxy /api0/* to external API
const API_BASE_URL = "/api0";

export interface ProductQuery {
  gender?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  categoryName?: string;
  titleQuery?: string;
  genderId?: string;
  page?: number;
  limit?: number;
  sort?: string;
  brandId?: string;
  color?: string;
  size?: string;
  priceMin?: number;
  priceMax?: number;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  langForms?: Array<{
    title: string;
    description?: string;
    lang?: string;
  }>;
  image: Array<{ link: string; alt?: string }>;
  sellPrice: number;
  originalPrice?: number;
  brand: string;
  categories: string[];
  variants: any[];
  quantityPerLot: number;
  sold: Array<{ soldQty: number }>;
  [key: string]: any;
}

export interface ProductStock {
  id: string;
  size?: string;
  dimension?: string;
  color?: string;
  metal?: string;
  variant: string;
  variantName: string;
  quantity: number;
  productId: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page?: number;
  totalPages?: number;
}

class ProductService {
  /**
   * Get products list with optional filters and pagination
   */
  async getProducts(query: ProductQuery = {}): Promise<ProductsResponse> {
    try {
      let url = `${API_BASE_URL}/filtered-customer-catalog`;

      // Build query string
      const params = new URLSearchParams();
      
      if (query.genderId) params.append("genderId", query.genderId);
      if (query.category) params.append("category", query.category);
      if (query.subCategory) params.append("subCategory", query.subCategory);
      if (query.brandId) params.append("brandId", query.brandId);
      if (query.titleQuery) params.append("titleQuery", query.titleQuery);
      if (query.color) params.append("color", query.color);
      if (query.size) params.append("size", query.size);
      if (query.priceMin) params.append("priceMin", query.priceMin.toString());
      if (query.priceMax) params.append("priceMax", query.priceMax.toString());
      if (query.sort) params.append("sort", query.sort);
      if (query.page) params.append("page", query.page.toString());
      if (query.limit) params.append("limit", query.limit.toString());

      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }

      const response = await apiClient.get<Product[]>(url);
      const products = Array.isArray(response.data) ? response.data : [];

      // Get total count if needed
      let total = products.length;
      if (query.page || query.limit) {
        const countUrl = `${API_BASE_URL}/filtered-customer-catalog-count${queryString ? `?${queryString}` : ""}`;
        try {
          const countResponse = await apiClient.get<{ count: number }>(countUrl);
          total = countResponse.data?.count || products.length;
        } catch (error) {
          // Fallback to products length if count fails
          total = products.length;
        }
      }

      return {
        products,
        total,
        page: query.page || 1,
        totalPages: query.limit ? Math.ceil(total / query.limit) : 1,
      };
    } catch (error: any) {
      console.error("Get products error:", error);
      throw error;
    }
  }

  /**
   * Get products by gender
   */
  async getProductsByGender(gender: string): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>(
        `${API_BASE_URL}/customer-catalog-gender-list/${gender}`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get products by gender error:", error);
      throw error;
    }
  }

  /**
   * Get products by category (gender, category, subCategory)
   */
  async getProductsByCategory(
    genderId: string,
    categoryId?: string,
    subCategoryId?: string
  ): Promise<ProductsResponse> {
    const query: ProductQuery = { genderId };
    if (categoryId) query.category = categoryId;
    if (subCategoryId) query.subCategory = subCategoryId;
    return this.getProducts(query);
  }

  /**
   * Get products by brand
   */
  async getProductsByBrand(
    genderId: string,
    brandId: string,
    categoryId?: string,
    subCategoryId?: string
  ): Promise<ProductsResponse> {
    const query: ProductQuery = { genderId, brandId };
    if (categoryId) query.category = categoryId;
    if (subCategoryId) query.subCategory = subCategoryId;
    return this.getProducts(query);
  }

  /**
   * Get products by designer/category name
   */
  async getProductsByDesigner(categoryName: string): Promise<ProductsResponse> {
    const query: ProductQuery = { categoryName };
    return this.getProducts(query);
  }

  /**
   * Search products by title query
   */
  async searchProducts(
    titleQuery: string,
    genderId?: string,
    page?: number,
    limit?: number
  ): Promise<ProductsResponse> {
    const query: ProductQuery = { titleQuery, page, limit };
    if (genderId) query.genderId = genderId;
    return this.getProducts(query);
  }

  /**
   * Get single product by ID
   */
  async getProductById(productId: string): Promise<Product> {
    try {
      const response = await apiClient.get<Product>(
        `${API_BASE_URL}/customer-product-details/${productId}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Get product by ID error:", error);
      throw error;
    }
  }

  /**
   * Get product query (variant stock check)
   * Returns product stock information for a specific variant
   * Note: This uses API1 endpoint based on Angular code
   */
  async getProductQuery(
    productId: string,
    size?: string,
    dimension?: string,
    color?: string,
    metal?: string
  ): Promise<ProductStock> {
    try {
      // Use relative URL for Next.js rewrites (proxies to external API)
      const API1_BASE_URL = "/api1";
      
      // Build query parameters
      const params = new URLSearchParams({
        productId,
      });
      if (size) params.append("size", size);
      if (dimension) params.append("dimension", dimension);
      if (color) params.append("color", color);
      if (metal) params.append("metal", metal);

      const queryString = params.toString();
      const url = `${API1_BASE_URL}/productQuery?${queryString}`;

      const response = await apiClient.get<ProductStock>(url);
      return response.data;
    } catch (error: any) {
      console.error("Get product query error:", error);
      throw error;
    }
  }

  /**
   * Get limited products
   */
  async getProductsInLimit(limit: number): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>(
        `${API_BASE_URL}/customer-catalog-limited-list/${limit}`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get products in limit error:", error);
      throw error;
    }
  }

  /**
   * Get welcome products (first 100)
   */
  async getWelcomeProducts(): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>(
        `${API_BASE_URL}/customer-catalog-list-1to100`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get welcome products error:", error);
      throw error;
    }
  }

  /**
   * Get related products (by category or brand)
   * Note: This might need a separate endpoint, for now using category
   */
  async getRelatedProducts(
    productId: string,
    categoryIds: string[],
    limit: number = 8
  ): Promise<Product[]> {
    try {
      // Use category-based products as related products
      // You may need to adjust this based on actual API
      if (categoryIds.length === 0) return [];

      const query: ProductQuery = {
        category: categoryIds[0],
        limit,
      };

      const response = await this.getProducts(query);
      
      // Filter out the current product
      return response.products.filter((p) => p._id !== productId);
    } catch (error: any) {
      console.error("Get related products error:", error);
      return [];
    }
  }

  /**
   * Check if product is sold out
   */
  isProductSold(product: Product): boolean {
    const sold = product.sold || [];
    if (sold.length === 0) return false;

    const totalSoldQty = sold.reduce(
      (sum, item) => sum + (item.soldQty || 0),
      0
    );
    return product.quantityPerLot <= totalSoldQty;
  }
}

export const productService = new ProductService();

