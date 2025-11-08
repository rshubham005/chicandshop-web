/**
 * Tab Service
 * Manages modal state and navigation for tabs
 * Replaces Angular TabService
 */

import { platformService } from "./platformService";
import { useAuthStore } from "@/store/authStore";
import { Menu } from "./navService";

class TabService {
  private deviceWidth: number = 0;

  constructor() {
    this.deviceWidth = platformService.width;
    // Update on resize
    if (typeof window !== "undefined") {
      window.addEventListener("resize", () => {
        this.deviceWidth = platformService.width;
      });
    }
  }

  /**
   * Open menu modal (mobile or tablet)
   */
  openMenu(menuItems: Menu[]): void {
    // This will be handled by React components
    // The actual modal opening is done through state management
    // This service is kept for consistency with Angular version
  }

  /**
   * Show menu modal based on device width
   */
  showMenuModal(menuItems: Menu[]): "mobile" | "tablet" {
    if (this.deviceWidth < 577) {
      return "mobile";
    } else if (this.deviceWidth > 576) {
      return "tablet";
    }
    return "tablet";
  }

  /**
   * Open account modal (login or user profile)
   */
  openAccount(): void {
    // This will be handled by React components
    // Check if user is authenticated and show appropriate modal
  }

  /**
   * Show account modal based on device width
   */
  showAccountModal(): {
    size: "mobile" | "tablet";
    type: "login" | "profile";
  } {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const size = this.deviceWidth < 577 ? "mobile" : "tablet";
    const type = isAuth ? "profile" : "login";

    return { size, type };
  }

  /**
   * Show wishlist modal
   */
  showWishList(): void {
    // This will be handled by React components
  }

  /**
   * Show wishlist modal based on device width and auth status
   */
  showWishesModal(): "page" | "modal" | "account" {
    const isAuth = useAuthStore.getState().isAuthenticated;
    const user = useAuthStore.getState().user;

    if (this.deviceWidth < 577) {
      return "page"; // Navigate to page on mobile
    } else if (this.deviceWidth > 576) {
      if (isAuth && user?.displayName !== "Guest") {
        return "modal"; // Show modal on tablet/desktop
      } else {
        return "account"; // Show account modal if not authenticated
      }
    }
    return "modal";
  }
}

// Export singleton instance
export const tabService = new TabService();

