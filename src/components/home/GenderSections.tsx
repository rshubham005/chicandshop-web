"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { settingsService, type AppSettings } from "@/lib/services/settingsService";
import Image from "next/image";
import styles from "./GenderSections.module.scss";

interface GenderSection {
  name: string;
  subtitle: string;
  img: string;
  url: string;
}

export function GenderSections() {
  const router = useRouter();
  const { width: deviceWidth } = usePlatform();
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Fix hydration issue by only setting screen size after mount
  useEffect(() => {
    setIsMounted(true);
    setIsSmallScreen(deviceWidth < 767);
  }, [deviceWidth]);

  // Fetch settings for gender section images
  const { data: settings } = useQuery<AppSettings>({
    queryKey: ["settings"],
    queryFn: () => settingsService.getSettings(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Define gender sections with static button labels
  const sectionList: GenderSection[] = [
    {
      name: "WOMEN",
      subtitle: "Explore the new Luxury Collection of Women's.",
      img: settings?.images?.[0]?.link || "",
      url: "/luxury/shopping/collection/women",
    },
    {
      name: "MEN",
      subtitle: "Explore the outfits and accessories of the Men's Collection.",
      img: settings?.images?.[1]?.link || "",
      url: "/luxury/shopping/collection/men",
    },
    {
      name: "KIDS",
      subtitle: "Explore the new Luxury Collection for Kids.",
      img: settings?.images?.[2]?.link || "",
      url: "/luxury/shopping/collection/girl",
    },
  ];

  const handleNavigate = (url: string) => {
    router.push(url);
  };

  return (
    <div className={styles.sectionGrid}>
      {/* Women and Men sections side-by-side */}
      <div className={styles.adultsRow}>
        {sectionList.slice(0, 2).map((section, i) => (
          <div key={section.name} className={styles.sectionCol}>
            <div className={styles.sectionCard}>
              {section.img && (
                <Image
                  src={section.img}
                  alt={section.name}
                  width={800}
                  height={600}
                  className={styles.sectionImg}
                  unoptimized
                />
              )}
              {isMounted && !isSmallScreen && (
                <div className={`${styles.adultsFab} ${i === 0 ? styles.womenFab : styles.menFab}`}>
                  <button
                    className={styles.shopButton}
                    onClick={() => handleNavigate(section.url)}
                  >
                    SHOP {section.name}S
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile buttons for Women and Men */}
      {isMounted && isSmallScreen && (
        <div className={styles.btnsRow}>
          {sectionList.slice(0, 2).map((section) => (
            <button
              key={`btn-${section.name}`}
              className={styles.menuBtn}
              onClick={() => handleNavigate(section.url)}
            >
              SHOP {section.name}S
            </button>
          ))}
        </div>
      )}

      {/* Kids section full-width */}
      <div className={styles.kidsRow}>
        <div className={styles.sectionCard}>
          {sectionList[2]?.img && (
            <Image
              src={sectionList[2].img}
              alt={sectionList[2].name}
              width={1600}
              height={600}
              className={styles.sectionImg}
              unoptimized
            />
          )}
          {isMounted && !isSmallScreen && (
            <div className={styles.kidsFab}>
              <button
                className={styles.shopButton}
                onClick={() => handleNavigate(sectionList[2].url)}
              >
                SHOP {sectionList[2].name}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile button for Kids */}
      {isMounted && isSmallScreen && (
        <div className={styles.btnsRow}>
          <button
            className={styles.menuBtn}
            onClick={() => handleNavigate(sectionList[2].url)}
          >
            SHOP {sectionList[2].name}
          </button>
        </div>
      )}
    </div>
  );
}

