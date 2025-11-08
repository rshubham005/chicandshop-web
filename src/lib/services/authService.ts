/**
 * Auth Service
 * Replaces Angular AuthService
 * Handles authentication, login, register, logout, token management
 */
import { jwtDecode } from "jwt-decode";
import apiClient from "@/lib/api/client";
import { cookies } from "@/lib/utils/cookies";
import { storage } from "@/lib/utils/storage";
import { useAuthStore } from "@/store/authStore";
import { MyUser } from "@/types";

// Use relative URL for Next.js rewrites (proxies to external API)
// In development/production, rewrites will proxy /api0/* to external API
const API_BASE_URL = "/api0";
const LOGIN_URL = `${API_BASE_URL}/auth`;
const SIGNUP_URL = `${API_BASE_URL}/add-user`;
const RESET_PASSWORD_URL = `${API_BASE_URL}/reset-password`;

export interface LoginResponse extends MyUser {
  token: string;
}

export interface RegisterDetails {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  text_name: string;
  oneSignal_player_id?: string;
  oneSignal_pushToken?: string;
  oneSignal_segment?: string;
  gender: string;
  phone: string;
  terms_and_condition_accepted: boolean;
  lang_key: string;
  country: string;
}

export interface PasswordResetRequest {
  email: string;
  lang_key: string;
  device: string;
  browser: string;
  ipAddress: string;
  country: string;
}

class AuthService {
  /**
   * Check if user is authenticated
   * Validates JWT token expiration
   */
  isAuthenticated(): boolean {
    const { user } = useAuthStore.getState();
    
    if (!user || !user.token) {
      return false;
    }

    try {
      const decodedToken: any = jwtDecode(user.token);
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Check if token is expired (with 1 second buffer)
      if (decodedToken.exp < currentTime + 1) {
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Token decode error:", error);
      return false;
    }
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      // Get device info for mobile apps (if available)
      const playerId = storage.get("playerId") || "";
      const pushToken = storage.get("pushToken") || "";

      const response = await apiClient.post<LoginResponse>(LOGIN_URL, {
        email: email.toLowerCase(),
        password,
        playerId,
        pushToken,
      });

      if (response.data) {
        await this.createSessionUser(response.data);
        return response.data;
      }

      throw new Error("Login failed: No user data received");
    } catch (error: any) {
      console.error("Login error:", error);
      throw error;
    }
  }

  /**
   * Register new user
   */
  async register(
    email: string,
    password: string,
    details: Omit<RegisterDetails, "email" | "password">
  ): Promise<MyUser> {
    try {
      const response = await apiClient.post<MyUser>(SIGNUP_URL, {
        email: email.toLowerCase(),
        password,
        ...details,
      });

      return response.data;
    } catch (error: any) {
      console.error("Register error:", error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    this.removeSessionUser();
    // Redirect to login page
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(request: PasswordResetRequest): Promise<void> {
    try {
      await apiClient.post(`${API_BASE_URL}/request-password-reset`, request);
    } catch (error: any) {
      console.error("Password reset request error:", error);
      throw error;
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post(
        RESET_PASSWORD_URL,
        { password: newPassword },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error: any) {
      console.error("Reset password error:", error);
      throw error;
    }
  }

  /**
   * Create session user
   * Stores user in Zustand store, localStorage, and cookies
   */
  async createSessionUser(userData: LoginResponse): Promise<boolean> {
    try {
      const { token, ...user } = userData;

      // Store token separately for cookie (to avoid cookie size limits)
      const userWithoutToken = { ...user };
      
      // Store in Zustand store (will persist to localStorage)
      useAuthStore.getState().setUser({ ...userWithoutToken, token } as MyUser);

      // Store in localStorage
      await storage.set("sessionUser", { ...userWithoutToken, token });

      // Store in cookies for SSR
      this.setUserCookie(userWithoutToken, token);

      // Update device info if needed
      if (user.id) {
        await this.updateDevice(user.id, false);
      }

      return true;
    } catch (error) {
      console.error("Create session user error:", error);
      return false;
    }
  }

  /**
   * Remove session user
   * Clears user from Zustand store, localStorage, and cookies
   */
  removeSessionUser(): void {
    // Clear Zustand store
    useAuthStore.getState().logout();

    // Clear localStorage
    storage.remove("sessionUser");

    // Clear cookies
    const hostname = typeof window !== "undefined" ? window.location.hostname : "";
    const domain = hostname.includes("localhost")
      ? undefined
      : "chicandshopqatar.com";

    if (domain) {
      cookies.remove("cnsSsnUser", { path: "/", domain });
      cookies.remove("cnsSsnUserToken", { path: "/", domain });
    } else {
      cookies.remove("cnsSsnUser", { path: "/" });
      cookies.remove("cnsSsnUserToken", { path: "/" });
    }
  }

  /**
   * Set user cookie for SSR
   */
  private setUserCookie(user: MyUser, token: string): void {
    const hostname = typeof window !== "undefined" ? window.location.hostname : "";
    const date = new Date();
    date.setTime(date.getTime() + 60 * 60 * 1000); // 1 hour expiration

    const cookieOptions: any = {
      expires: date,
      path: "/",
    };

    if (!hostname.includes("localhost") && !hostname.includes("login")) {
      cookieOptions.domain = "chicandshopqatar.com";
    }

    // Store user without token (to avoid cookie size limits)
    cookies.set("cnsSsnUser", JSON.stringify(user), cookieOptions);
    cookies.set("cnsSsnUserToken", token, cookieOptions);
  }

  /**
   * Update device info (for mobile apps)
   */
  async updateDevice(userId: string, isGuest: boolean): Promise<void> {
    // This would typically update device info for push notifications
    // For web-only migration, this can be a no-op or simplified
    try {
      const token = storage.get("CAQFcmToken");
      if (token) {
        await apiClient.post(`${API_BASE_URL}/update-device`, {
          token,
          userId,
          isGuest,
        });
      }
    } catch (error) {
      // Silently fail - device update is not critical
      console.warn("Device update failed:", error);
    }
  }

  /**
   * Check if user exists by phone or email
   */
  async userExists(phone: string, email: string): Promise<boolean> {
    try {
      const response = await apiClient.get(
        `${API_BASE_URL}/exists-user/${phone}/${email}`
      );
      return !!response.data;
    } catch (error) {
      console.error("Check user exists error:", error);
      return false;
    }
  }

  /**
   * Get current user from session
   */
  getCurrentUser(): MyUser | null {
    return useAuthStore.getState().user;
  }

  /**
   * Refresh token (if token refresh endpoint exists)
   */
  async refreshToken(): Promise<string | null> {
    try {
      const currentUser = this.getCurrentUser();
      if (!currentUser?.token) {
        return null;
      }

      // TODO: Implement token refresh endpoint if available
      // const response = await apiClient.post(`${API_BASE_URL}/refresh-token`, {
      //   token: currentUser.token,
      // });
      // return response.data.token;

      // For now, return current token if still valid
      if (this.isAuthenticated()) {
        return currentUser.token || null;
      }

      return null;
    } catch (error) {
      console.error("Token refresh error:", error);
      return null;
    }
  }
}

export const authService = new AuthService();

