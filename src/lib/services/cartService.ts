/**
 * Cart Service
 * Handles cart operations, coupon validation, and order creation
 * Replaces Angular BagsService and ServerService cart methods
 */
import apiClient from "@/lib/api/client";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { CartItem } from "@/types";
import { productService } from "./productService";
import { paymentService } from "./paymentService";

// Use relative URL for Next.js rewrites (proxies to external API)
const API_BASE_URL = "/api0";
const API1_BASE_URL = "/api1";

export interface Coupon {
  id?: string;
  _id?: string;
  code: string;
  discount: number;
  discountAmount?: number;
  [key: string]: any;
}

export interface Address {
  id?: string;
  _id?: string;
  userId: string;
  firstname: string;
  lastname: string;
  phone: string;
  line_1: string;
  line_2?: string;
  city: string;
  country: string;
  zip_postcode?: string;
  [key: string]: any;
}

export interface ShippingOption {
  id?: string;
  _id?: string;
  name: string;
  company: string;
  method: string;
  fees: number;
  [key: string]: any;
}

export interface OrderModel {
  userId: string;
  address: string;
  delivery: string;
  deliveryPhone: string;
  shipping_company: string;
  shipping_method: string;
  shipping_fees: number;
  payment_method: string;
  comment?: string;
  nb_items: number;
  currency: string;
  discount: number;
  totalWItax: number;
  customer_coupon_id?: string;
  [key: string]: any;
}

export interface OrderDetailModel {
  server0_product_id: string;
  server0_order_id: string;
  server1_stock_id: number;
  quantity: number;
  price: number;
  size: string;
  variant: string;
  [key: string]: any;
}

class CartService {
  private selectedCoupon: Coupon | null = null;
  private selectedAddress: Address | null = null;

  /**
   * Get selected coupon
   */
  getSelectedCoupon(): Coupon | null {
    return this.selectedCoupon;
  }

  /**
   * Set selected coupon
   */
  setSelectedCoupon(coupon: Coupon | null): void {
    this.selectedCoupon = coupon;
  }

  /**
   * Get selected address
   */
  getSelectedAddress(): Address | null {
    return this.selectedAddress;
  }

  /**
   * Set selected address
   */
  setSelectedAddress(address: Address | null): void {
    this.selectedAddress = address;
  }

  /**
   * Get cart from backend (if user is logged in)
   */
  async getCart(): Promise<CartItem[]> {
    try {
      const { isAuthenticated } = useAuthStore.getState();
      if (!isAuthenticated) {
        // Return local cart for guest users
        return useCartStore.getState().items;
      }

      // TODO: Implement API call to fetch cart from backend
      // const response = await apiClient.get(`${API1_BASE_URL}/cart-list`);
      // return response.data || [];

      // For now, return local cart
      return useCartStore.getState().items;
    } catch (error: any) {
      console.error("Get cart error:", error);
      // Return local cart on error
      return useCartStore.getState().items;
    }
  }

  /**
   * Add item to cart (sync with backend if logged in)
   */
  async addToCart(
    product: any,
    size?: { size?: string; dimension?: string },
    variant?: { color?: string; metal?: string }
  ): Promise<void> {
    const { showToast } = useUIStore.getState();
    const { addItem, getTotalPrice } = useCartStore.getState();
    const { isAuthenticated } = useAuthStore.getState();

    const normalizedSize = size?.size?.toLowerCase().split(" ").join("-") || "";
    const normalizedDimension = size?.dimension?.toLowerCase().split(" ").join("-") || "";
    const color = variant?.color || "";
    const metal = variant?.metal || "";

    try {
      // Check stock availability
      const stock = await productService.getProductQuery(
        product._id,
        normalizedSize,
        normalizedDimension,
        color,
        metal
      );

      if (stock.quantity <= 0) {
        showToast("Out of stock");
        return;
      }

      // Check total amount limit (QAR 100,000)
      const currentTotal = getTotalPrice();
      if (currentTotal + product.sellPrice > 100000) {
        showToast(
          "The total amount of your purchase exceeds QAR100,000.00. Please contact us at contact@chicandshopqatar.com"
        );
        return;
      }

      // Create cart item
      const cartItem: CartItem = {
        id: product._id,
        _id: product._id,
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
        variantsSelected: [],
        brandName: null,
      };

      // Add to local cart
      addItem(cartItem);

      // Sync with backend if logged in
      if (isAuthenticated) {
        // TODO: Implement API call to add to backend cart
        // await apiClient.post(`${API1_BASE_URL}/cart-add`, cartItem);
      }

      showToast("Added to bag");
    } catch (error: any) {
      console.error("Add to cart error:", error);
      const errorMsg =
        error.response?.data?.message || error.message || "Failed to add to bag";
      showToast(errorMsg);
    }
  }

  /**
   * Remove item from cart
   */
  async removeFromCart(itemId: string, size?: string, variant?: string): Promise<void> {
    const { removeItem } = useCartStore.getState();
    const { isAuthenticated } = useAuthStore.getState();

    try {
      // Remove from local cart
      removeItem(itemId);

      // Sync with backend if logged in
      if (isAuthenticated) {
        // TODO: Implement API call to remove from backend cart
        // await apiClient.post(`${API1_BASE_URL}/cart-remove`, { itemId, size, variant });
      }
    } catch (error: any) {
      console.error("Remove from cart error:", error);
    }
  }

  /**
   * Update item quantity
   */
  async updateQuantity(itemId: string, quantity: number): Promise<void> {
    const { updateQuantity, items } = useCartStore.getState();
    const { isAuthenticated } = useAuthStore.getState();

    try {
      // Validate quantity
      const item = items.find((i) => i._id === itemId);
      if (!item) return;

      if (quantity < 1) {
        quantity = 1;
      }
      if (quantity > item.stockQty) {
        quantity = item.stockQty;
      }

      // Update local cart
      updateQuantity(itemId, quantity);

      // Sync with backend if logged in
      if (isAuthenticated) {
        // TODO: Implement API call to update backend cart
        // await apiClient.post(`${API1_BASE_URL}/cart-update`, { itemId, quantity });
      }
    } catch (error: any) {
      console.error("Update quantity error:", error);
    }
  }

  /**
   * Get available coupons
   */
  async getCoupons(): Promise<Coupon[]> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/list-coupons`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get coupons error:", error);
      return [];
    }
  }

  /**
   * Get coupon by ID
   */
  async getCoupon(id: string): Promise<Coupon | null> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/read-coupon/${id}`);
      return response.data || null;
    } catch (error: any) {
      console.error("Get coupon error:", error);
      return null;
    }
  }

  /**
   * Validate and apply coupon code
   */
  async applyCoupon(couponCode: string): Promise<Coupon | null> {
    try {
      const coupons = await this.getCoupons();
      const coupon = coupons.find((c) => c.code.toLowerCase() === couponCode.toLowerCase());

      if (!coupon) {
        throw new Error("Invalid coupon code");
      }

      this.selectedCoupon = coupon;
      return coupon;
    } catch (error: any) {
      console.error("Apply coupon error:", error);
      throw error;
    }
  }

  /**
   * Remove applied coupon
   */
  removeCoupon(): void {
    this.selectedCoupon = null;
  }

  /**
   * Clear cart
   */
  clearCart(): void {
    const { clearCart } = useCartStore.getState();
    clearCart();
  }

  /**
   * Calculate discount amount
   */
  calculateDiscount(subtotal: number, coupon: Coupon | null): number {
    if (!coupon || !coupon.discount) return 0;
    return Math.round((subtotal * coupon.discount) / 100);
  }

  /**
   * Calculate totals
   */
  calculateTotals(
    items: CartItem[],
    shippingFees: number = 0,
    coupon: Coupon | null = null
  ): {
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
  } {
    const subtotal = items
      .filter((item) => item.isCheck)
      .reduce((sum, item) => sum + item.price * item.num, 0);

    const discount = this.calculateDiscount(subtotal, coupon);
    const total = subtotal - discount + shippingFees;

    return {
      subtotal,
      discount,
      shipping: shippingFees,
      total,
    };
  }

  /**
   * Validate stock for all cart items
   */
  async validateStock(items: CartItem[]): Promise<{
    valid: boolean;
    outOfStockItems: CartItem[];
    updatedItems: CartItem[];
  }> {
    const outOfStockItems: CartItem[] = [];
    const updatedItems: CartItem[] = [];

    try {
      for (const item of items) {
        const stock = await productService.getProductQuery(
          item.id,
          item.size,
          item.dimension,
          item.variant?.includes("color:") ? item.variant.split(":")[1] : "",
          item.variant?.includes("metal:") ? item.variant.split(":")[1] : ""
        );

        if (stock.quantity <= 0) {
          outOfStockItems.push(item);
        } else if (item.num > stock.quantity) {
          // Update quantity to available stock
          updatedItems.push({ ...item, num: stock.quantity, stockQty: stock.quantity });
        } else {
          updatedItems.push({ ...item, stockQty: stock.quantity });
        }
      }

      return {
        valid: outOfStockItems.length === 0,
        outOfStockItems,
        updatedItems,
      };
    } catch (error: any) {
      console.error("Validate stock error:", error);
      return {
        valid: false,
        outOfStockItems: items,
        updatedItems: [],
      };
    }
  }

  /**
   * Get user addresses
   */
  async getUserAddresses(userId: string): Promise<Address[]> {
    try {
      const response = await apiClient.get(`${API1_BASE_URL}/user-address-read/${userId}`);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get user addresses error:", error);
      return [];
    }
  }

  /**
   * Get shipping options
   */
  async getShippingOptions(): Promise<ShippingOption[]> {
    try {
      // TODO: Implement API call when endpoint is available
      // const response = await apiClient.get(`${API_BASE_URL}/shipping-options`);
      // return Array.isArray(response.data) ? response.data : [];

      // Default shipping options
      return [
        {
          name: "Standard Shipping",
          company: "Standard",
          method: "standard",
          fees: 0,
        },
      ];
    } catch (error: any) {
      console.error("Get shipping options error:", error);
      return [];
    }
  }

  /**
   * Create order
   */
  async createOrder(orderModel: OrderModel, orderDetails: OrderDetailModel[]): Promise<any> {
    try {
      const response = await apiClient.post(`${API1_BASE_URL}/customer-order-create`, orderModel);
      const order = response.data;

      // Create order items
      const orderItemOps = orderDetails.map((detail) => {
        detail.server0_order_id = order.id;
        return apiClient.post(`${API1_BASE_URL}/customer-item-create`, detail);
      });

      // Create order history
      const historyModel = {
        server0_order_id: order.id,
        server0_user_id: orderModel.userId,
        order_status_id: 1, // Pending
        comment: "Order created",
        date: new Date().toISOString(),
      };
      orderItemOps.push(apiClient.post(`${API1_BASE_URL}/customer-order-history-create`, historyModel));

      // Destock items
      const destockOps = orderDetails.map((detail) =>
        apiClient.post(`${API1_BASE_URL}/product-destock`, {
          server1_stock_id: detail.server1_stock_id,
          quantity: detail.quantity,
        })
      );

      // Execute all operations
      await Promise.all([...orderItemOps, ...destockOps]);

      // Set payment order details
      const cartDetails = orderDetails.map((detail, index) => {
        const item = items.find((i) => i.id === detail.server0_product_id);
        return {
          name: item?.name || "",
          price: detail.price_pu || detail.price,
          brandName: item?.brandName || "",
        };
      });

      paymentService.setOrderDetails(
        order.id,
        order.orderNo || "",
        orderModel.nb_items,
        orderModel.totalWItax,
        orderModel.firstname,
        orderModel.lastname,
        orderModel.telephone,
        orderModel.country || "",
        orderModel.shipping_fees,
        cartDetails
      );

      return order;
    } catch (error: any) {
      console.error("Create order error:", error);
      throw error;
    }
  }

  /**
   * Sync local cart with backend
   */
  async syncCart(): Promise<void> {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) return;

    try {
      // TODO: Implement cart sync logic
      // Fetch cart from backend and merge with local cart
    } catch (error: any) {
      console.error("Sync cart error:", error);
    }
  }
}

export const cartService = new CartService();

