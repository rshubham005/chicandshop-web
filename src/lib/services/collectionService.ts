/**
 * Collection Service
 * Handles collection-related business logic (wishlist, cart, product brand)
 */
import { Product } from "./productService";
import { useAuthStore } from "@/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { Brand } from "./settingsService";
import { productService } from "./productService";
import apiClient from "@/lib/api/client";
import { useUIStore } from "@/store/uiStore";

// Use relative URL for Next.js rewrites (proxies to external API)
// In development/production, rewrites will proxy /api1/* to external API
const API1_BASE_URL = "/api1";

class CollectionService {
  /**
   * Check if product is wished
   */
  isWished(productId: string): boolean {
    const wishlistItems = useWishlistStore.getState().items;
    return wishlistItems.some((item) => item.productId === productId);
  }

  /**
   * Check if product is sold out
   */
  isProductSold(product: Product): boolean {
    return productService.isProductSold(product);
  }

  /**
   * Get product brand from brand list
   */
  getProductBrand(brandId: string, brands: Brand[]): Brand | null {
    return brands.find((b) => b._id === brandId || b.id === brandId) || null;
  }

  /**
   * Toggle wishlist for a product
   */
  async wishIt(product: Product): Promise<void> {
    const { isAuthenticated, user } = useAuthStore.getState();
    const { addItem, removeItem, items } = useWishlistStore.getState();
    const { showToast } = useUIStore.getState();

    if (!isAuthenticated || !user || user.displayName === "Guest") {
      // Redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return;
    }

    const userId = user.id!;
    const productId = product._id;

    if (this.isWished(productId)) {
      // Remove from wishlist
      const wishlistItem = items.find((item) => item.productId === productId);
      if (wishlistItem?.id) {
        try {
          await apiClient.delete(`${API1_BASE_URL}/whishlist-delete/${wishlistItem.id}`);
          removeItem(productId);
          showToast("Removed from wishlist");
        } catch (error) {
          console.error("Remove wishlist error:", error);
          showToast("Failed to remove from wishlist");
        }
      }
    } else {
      // Add to wishlist
      try {
        const response = await apiClient.post(`${API1_BASE_URL}/whishlist-create`, {
          server0_user_id: userId,
          server0_product_id: productId,
        });
        if (response.data) {
          addItem({
            id: response.data.id || response.data._id,
            productId,
            userId,
            product: product,
          });
          showToast("Added to wishlist");
        }
      } catch (error) {
        console.error("Add wishlist error:", error);
        showToast("Failed to add to wishlist");
      }
    }
  }

  /**
   * Add product to cart
   */
  async addCart(cart: {
    product: Product;
    size?: { size?: string; dimension?: string };
    variant?: { color?: string; metal?: string };
  }): Promise<void> {
    const { showToast } = useUIStore.getState();
    const { addItem } = useCartStore.getState();

    const product = cart.product;
    const size = cart.size?.size || "";
    const dimension = cart.size?.dimension || "";
    const color = cart.variant?.color || "";
    const metal = cart.variant?.metal || "";

    // Normalize size/dimension for API (lowercase, replace spaces with dashes)
    const normalizedSize = size?.toLowerCase().split(" ").join("-") || "";
    const normalizedDimension = dimension?.toLowerCase().split(" ").join("-") || "";

    try {
      // Check stock availability
      const stock = await productService.getProductQuery(
        product._id,
        normalizedSize,
        normalizedDimension,
        color,
        metal
      );

      if (stock.quantity > 0) {
        // Add to cart
        const cartItem = {
          id: product._id,
          num: 1,
          isCheck: true,
          img: product.image?.[0]?.link || "",
          price: product.sellPrice,
          name: product.langForms?.[0]?.title || product.title,
          size: stock.size || normalizedSize,
          dimension: stock.dimension || normalizedDimension,
          variant: stock.variant || `${color ? `color:${color}` : `metal:${metal}`}`,
          variantName: stock.variant?.split(":")[0] || (color ? "color" : "metal"),
          stockId: stock.id,
          stockQty: stock.quantity,
          good: product,
        };

        addItem(cartItem);
        showToast("Added to bag");
      } else {
        showToast("Out of stock");
      }
    } catch (error: any) {
      console.error("Add to cart error:", error);
      const errorMsg =
        error.response?.data?.message || error.message || "Failed to add to bag";
      showToast(errorMsg);
    }
  }

  /**
   * Strip product title (remove brand name)
   */
  stripProductTitle(fullTitle: string, brandName: string): string {
    let title = fullTitle.toLowerCase().replace(brandName.toLowerCase(), "");
    if (title.includes("hermes")) {
      title = title.replace("hermes", "");
    }
    return title.trim();
  }
}

export const collectionService = new CollectionService();

