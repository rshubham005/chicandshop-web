/**
 * Cookie utility using js-cookie
 * Replaces ngx-cookie-service
 */
import Cookies from "js-cookie";

export const cookies = {
  /**
   * Get cookie value
   */
  get: (name: string): string | undefined => {
    return Cookies.get(name);
  },

  /**
   * Set cookie value
   */
  set: (
    name: string,
    value: string,
    options?: {
      expires?: number | Date;
      path?: string;
      domain?: string;
      secure?: boolean;
      sameSite?: "strict" | "lax" | "none";
    }
  ): void => {
    Cookies.set(name, value, options);
  },

  /**
   * Remove cookie
   */
  remove: (name: string, options?: { path?: string; domain?: string }): void => {
    Cookies.remove(name, options);
  },

  /**
   * Check if cookie exists
   */
  check: (name: string): boolean => {
    return Cookies.get(name) !== undefined;
  },
};

