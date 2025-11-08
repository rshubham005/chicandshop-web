/**
 * Platform Service
 * Replaces Ionic Platform service for device detection
 */

class PlatformService {
  private deviceWidth: number = 0;
  private deviceHeight: number = 0;
  private _isMobile: boolean = false;
  private _isMobileWeb: boolean = false;
  private _isTablet: boolean = false;
  private _isTabletWeb: boolean = false;
  private _isDesktop: boolean = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.updateDimensions();
      this.detectPlatform();
      
      // Update on resize
      window.addEventListener("resize", () => {
        this.updateDimensions();
        this.detectPlatform();
      });
    }
  }

  private updateDimensions(): void {
    this.deviceWidth = window.innerWidth;
    this.deviceHeight = window.innerHeight;
  }

  private detectPlatform(): void {
    const isMobileWidth = this.deviceWidth < 577;
    const isTabletWidth = this.deviceWidth > 576 && this.deviceWidth < 1025;
    const isDesktopWidth = this.deviceWidth > 1024;

    // For web-only migration, we don't have Cordova/Capacitor
    // All platforms are treated as web
    this._isMobile = false;
    this._isMobileWeb = isMobileWidth;
    this._isTablet = false;
    this._isTabletWeb = isTabletWidth;
    this._isDesktop = isDesktopWidth;
  }

  public get width(): number {
    return this.deviceWidth;
  }

  public get height(): number {
    return this.deviceHeight;
  }

  public get isMobile(): boolean {
    return this._isMobile;
  }

  public get isMobileWeb(): boolean {
    return this._isMobileWeb;
  }

  public get isTablet(): boolean {
    return this._isTablet;
  }

  public get isTabletWeb(): boolean {
    return this._isTabletWeb;
  }

  public get isDesktop(): boolean {
    return this._isDesktop;
  }

  // Helper to check if it's mobile or tablet web (common case)
  public get isMobileOrTabletWeb(): boolean {
    return this._isMobileWeb || this._isTabletWeb;
  }
}

// Export singleton instance
export const platformService = new PlatformService();

