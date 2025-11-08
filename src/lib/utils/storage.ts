/**
 * Storage utility - localStorage wrapper
 * Replaces Ionic Storage for web-only application
 */

export const storage = {
  /**
   * Get item from localStorage
   */
  get: <T = any>(key: string): T | null => {
    if (typeof window === "undefined") return null;
    
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting item from storage: ${key}`, error);
      return null;
    }
  },

  /**
   * Set item in localStorage
   */
  set: <T = any>(key: string, value: T): void => {
    if (typeof window === "undefined") return;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting item in storage: ${key}`, error);
    }
  },

  /**
   * Remove item from localStorage
   */
  remove: (key: string): void => {
    if (typeof window === "undefined") return;
    
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item from storage: ${key}`, error);
    }
  },

  /**
   * Clear all localStorage
   */
  clear: (): void => {
    if (typeof window === "undefined") return;
    
    try {
      localStorage.clear();
    } catch (error) {
      console.error("Error clearing storage", error);
    }
  },
};

