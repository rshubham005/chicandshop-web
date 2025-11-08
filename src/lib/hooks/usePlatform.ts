/**
 * Platform Hook
 * React hook for platform service
 */
"use client";

import { useEffect, useState } from "react";
import { platformService } from "@/lib/services/platformService";

export function usePlatform() {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? platformService.width : 0,
    height: typeof window !== "undefined" ? platformService.height : 0,
    isMobile: platformService.isMobile,
    isMobileWeb: platformService.isMobileWeb,
    isTablet: platformService.isTablet,
    isTabletWeb: platformService.isTabletWeb,
    isDesktop: platformService.isDesktop,
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: platformService.width,
        height: platformService.height,
        isMobile: platformService.isMobile,
        isMobileWeb: platformService.isMobileWeb,
        isTablet: platformService.isTablet,
        isTabletWeb: platformService.isTabletWeb,
        isDesktop: platformService.isDesktop,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return dimensions;
}

