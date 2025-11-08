/**
 * Variant Service
 * Handles product variant logic (size, dimension, color, metal)
 */
import { Product } from "./productService";
import { Options } from "./settingsService";

export interface VariantEntity {
  isMultiVariant: boolean;
  size?: string[];
  dimension?: string[];
  color?: any[];
  metal?: any[];
}

export interface ProductVariant {
  name: string;
  value: any[];
}

class VariantService {
  /**
   * Get variants entity for a product
   */
  getVariants(product: Product, options: Options[]): VariantEntity {
    if (!product.variants || !Array.isArray(product.variants)) {
      return { isMultiVariant: false };
    }

    const variants = product.variants;
    const variantEntity: VariantEntity = {
      isMultiVariant: false,
    };

    // Check if product has multiple variants
    const hasSize = variants.some((v: ProductVariant) => v.name === "size" && v.value?.length > 1);
    const hasDimension = variants.some(
      (v: ProductVariant) => v.name === "dimension" && v.value?.length > 1
    );
    const hasColor = variants.some((v: ProductVariant) => v.name === "color" && v.value?.length > 1);
    const hasMetal = variants.some((v: ProductVariant) => v.name === "metal" && v.value?.length > 1);

    variantEntity.isMultiVariant =
      hasSize || hasDimension || hasColor || hasMetal;

    // Extract variant values
    variants.forEach((variant: ProductVariant) => {
      switch (variant.name) {
        case "size":
          variantEntity.size = variant.value || [];
          break;
        case "dimension":
          variantEntity.dimension = variant.value || [];
          break;
        case "color":
          // Map color IDs to color objects from options
          if (options?.[0]?.colors && Array.isArray(variant.value)) {
            variantEntity.color = variant.value
              .map((colorId) => {
                return options[0].colors?.find((c: any) => c._id === colorId);
              })
              .filter(Boolean);
          }
          break;
        case "metal":
          variantEntity.metal = variant.value || [];
          break;
      }
    });

    return variantEntity;
  }

  /**
   * Get available sizes for a product
   */
  getSizes(product: Product): string[] {
    const sizeVariant = product.variants?.find(
      (v: ProductVariant) => v.name === "size"
    );
    return sizeVariant?.value || [];
  }

  /**
   * Get available dimensions for a product
   */
  getDimensions(product: Product): string[] {
    const dimensionVariant = product.variants?.find(
      (v: ProductVariant) => v.name === "dimension"
    );
    return dimensionVariant?.value || [];
  }

  /**
   * Get available colors for a product
   */
  getColors(product: Product, options: Options[]): any[] {
    const colorVariant = product.variants?.find(
      (v: ProductVariant) => v.name === "color"
    );
    if (!colorVariant?.value || !options?.[0]?.colors) {
      return [];
    }

    return colorVariant.value
      .map((colorId) => {
        return options[0].colors?.find((c: any) => c._id === colorId);
      })
      .filter(Boolean);
  }

  /**
   * Get available metals for a product
   */
  getMetals(product: Product): string[] {
    const metalVariant = product.variants?.find(
      (v: ProductVariant) => v.name === "metal"
    );
    return metalVariant?.value || [];
  }
}

export const variantService = new VariantService();

