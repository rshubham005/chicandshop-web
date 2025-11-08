"use client";

import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import { settingsService } from "@/lib/services/settingsService";
import styles from "./NewsBanner.module.scss";

interface Notice {
  id?: string;
  name: string | { en: string };
  date?: string;
  description?: string;
}

export function NewsBanner() {
  const [bannerText, setBannerText] = useState<string>("");
  const [hideBanner, setHideBanner] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [bannerTexts, setBannerTexts] = useState<string[]>([]);
  const [bannerTextIndex, setBannerTextIndex] = useState(0);

  // Fetch notices from API
  const { data: notices = [] } = useQuery<Notice[]>({
    queryKey: ["notices"],
    queryFn: () => settingsService.getNoticeList(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  useEffect(() => {
    if (notices && notices.length > 0) {
      const texts = notices.map((notice) => {
        if (typeof notice.name === "string") {
          return notice.name;
        }
        return notice.name?.en || "";
      }).filter(Boolean);
      
      setBannerTexts(texts);
      if (texts.length > 0) {
        setBannerText(texts[0]);
      }
    }
  }, [notices]);

  useEffect(() => {
    if (bannerTexts.length === 0) return;

    const intervalId = setInterval(() => {
      setIsAnimating(true);

      setTimeout(() => {
        setBannerTextIndex((prev) => {
          const nextIndex = (prev + 1) % bannerTexts.length;
          setBannerText(bannerTexts[nextIndex]);
          return nextIndex;
        });
        setIsAnimating(false);
      }, 300);
    }, 5000);

    return () => {
      clearInterval(intervalId);
    };
  }, [bannerTexts]);

  const hideNewsBanner = () => {
    setHideBanner(true);
  };

  if (hideBanner || !bannerText) {
    return null;
  }

  return (
    <div className={styles.newsBanner}>
      <p className={`${styles.banner} ${isAnimating ? styles.animate : ""}`}>
        {bannerText}
      </p>
      <button
        className={styles.closeButton}
        onClick={hideNewsBanner}
        aria-label="Close banner"
      >
        <FiX size={16} />
      </button>
    </div>
  );
}

