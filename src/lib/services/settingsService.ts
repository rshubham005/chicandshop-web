/**
 * Settings Service
 * Handles app settings, categories, brands, and options API calls
 */
import apiClient from "@/lib/api/client";

// Use relative URL for Next.js rewrites (proxies to external API)
// In development/production, rewrites will proxy /api0/* to external API
const API_BASE_URL = "/api0";

export interface AppSettings {
  genderPages: Array<{
    bannerDesc: string;
    bannerColor: string;
    secILDesc: string;
    secIRTDesc: string;
    secIRTCategory: string;
    secIRBDesc: string;
    secIRBCategory: string;
  }>;
  images: Array<{ link: string }>;
  [key: string]: any;
}

export interface Gender {
  name: string;
  id: string;
}

export interface Category {
  _id: string;
  id?: string;
  name: {
    en: string;
    fr?: string;
    ar?: string;
  };
  image?: string;
  genderId: string;
  [key: string]: any;
}

export interface Brand {
  _id: string;
  id?: string;
  name: {
    en: string;
    fr?: string;
    ar?: string;
  };
  image: string;
  [key: string]: any;
}

export interface Options {
  gender: Array<{
    _id: string;
    name: {
      en: string;
    };
  }>;
  colors?: any[];
  sizes?: any[];
  [key: string]: any;
}

export interface Notice {
  id?: string;
  _id?: string;
  name: string | { en: string; fr?: string; ar?: string };
  date?: string;
  description?: string;
}

export interface Banner {
  homeBannerID?: number;
  _id?: string;
  id?: string;
  image: Array<{ link: string }>;
  description?: string;
  gradient?: string;
  productId?: string;
  [key: string]: any;
}

class SettingsService {
  /**
   * Get app settings
   */
  async getSettings(): Promise<AppSettings> {
    try {
      const response = await apiClient.get<any[]>(
        `${API_BASE_URL}/settings-list`
      );
      const settings = Array.isArray(response.data) ? response.data : [];
      return settings[0] || null;
    } catch (error: any) {
      console.error("Get settings error:", error);
      throw error;
    }
  }

  /**
   * Get gender list from options
   */
  async getGenders(): Promise<Gender[]> {
    try {
      const options = await this.getOptions();
      const genders = options?.[0]?.gender || [];
      return genders.map((item: any) => ({
        name: item.name.en,
        id: item._id,
      }));
    } catch (error: any) {
      console.error("Get genders error:", error);
      throw error;
    }
  }

  /**
   * Get options list (gender, colors, sizes, etc.)
   */
  async getOptions(): Promise<Options[]> {
    try {
      const response = await apiClient.get<Options[]>(
        `${API_BASE_URL}/option-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get options error:", error);
      throw error;
    }
  }

  /**
   * Get categories level 0 (main categories)
   */
  async getCategoriesLvl0(): Promise<Category[]> {
    try {
      const response = await apiClient.get<Category[]>(
        `${API_BASE_URL}/category0AtoZ-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get categories lvl0 error:", error);
      throw error;
    }
  }

  /**
   * Get categories level 1 (sub categories)
   */
  async getCategoriesLvl1(): Promise<Category[]> {
    try {
      const response = await apiClient.get<Category[]>(
        `${API_BASE_URL}/category1AtoZ-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get categories lvl1 error:", error);
      throw error;
    }
  }

  /**
   * Get common category list for home page
   */
  async getCommonCategoryList(): Promise<Category[]> {
    try {
      const response = await apiClient.get<Category[]>(
        `${API_BASE_URL}/commonCategory-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get common category list error:", error);
      throw error;
    }
  }

  /**
   * Get brand list
   */
  async getBrandList(): Promise<Brand[]> {
    try {
      const response = await apiClient.get<Brand[]>(
        `${API_BASE_URL}/brandAtoZ-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get brand list error:", error);
      throw error;
    }
  }

  /**
   * Get notice list for home banner
   */
  async getNoticeList(): Promise<Notice[]> {
    try {
      const response = await apiClient.get<Notice[]>(
        `${API_BASE_URL}/home-notice-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get notice list error:", error);
      throw error;
    }
  }

  /**
   * Get banner list for home page
   */
  async getBanners(): Promise<Banner[]> {
    try {
      const response = await apiClient.get<Banner[]>(
        `${API_BASE_URL}/banner-list`
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error("Get banners error:", error);
      throw error;
    }
  }

  /**
   * Get app info (includes Simplify key for payments)
   */
  async getAppInfo(): Promise<any> {
    try {
      const response = await apiClient.get(`${API_BASE_URL}/app-info-list`);
      return Array.isArray(response.data) && response.data.length > 0
        ? response.data[0]
        : null;
    } catch (error: any) {
      console.error("Get app info error:", error);
      throw error;
    }
  }
}

export const settingsService = new SettingsService();

