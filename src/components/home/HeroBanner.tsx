"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { settingsService, type Banner } from "@/lib/services/settingsService";
import Image from "next/image";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";
import styles from "./HeroBanner.module.scss";

export function HeroBanner() {
  const router = useRouter();
  const { width: deviceWidth } = usePlatform();
  const isSmallScreen = deviceWidth < 991;

  // Fetch banners from API
  const { data: banners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["banners"],
    queryFn: () => settingsService.getBanners(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const handleShopNow = (productId?: string) => {
    if (productId) {
      router.push(`/luxury/shop/${productId}`);
    } else {
      router.push("/luxury/shopping/collection/women");
    }
  };

  if (isLoading || banners.length === 0) {
    return null;
  }

  return (
    <div className={styles.banner}>
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        className={styles.swiper}
        initialSlide={1}
      >
        {banners.map((banner, index) => {
          const isIntroBanner = banner.homeBannerID === 1;
          const descriptionParts = banner.description?.split("-") || [];
          const gradient = banner.gradient || "";

          return (
            <SwiperSlide key={banner._id || banner.id || index} className={styles.bannerSlide}>
              <div
                className={styles.slideContent}
                style={gradient ? { background: gradient } : undefined}
              >
                <div className={styles.imageRow}>
                  <div
                    className={`${styles.imageCol} ${styles.imageColLeft} ${isIntroBanner ? styles.introBanner : ""}`}
                  >
                    {banner.image?.[0] && (
                      <Image
                        src={banner.image[0].link}
                        alt="Banner"
                        width={1200}
                        height={600}
                        className={styles.bannerImage}
                        unoptimized
                        priority={index === 0}
                      />
                    )}
                  </div>

                  {!isSmallScreen && !isIntroBanner && banner.image?.[1] && (
                    <div className={`${styles.imageCol} ${styles.imageColRight}`}>
                      <Image
                        src={banner.image[1].link}
                        alt="Banner"
                        width={1200}
                        height={600}
                        className={styles.bannerImage}
                        unoptimized
                      />
                    </div>
                  )}
                </div>

                <div className={styles.overlay}>
                  <div className={styles.overlayContainer}>
                    {isIntroBanner ? (
                      <div>
                        <h3>WELCOME AT</h3>
                        <h3>CHIC & SHOP QATAR</h3>
                        <br />
                        <h2 className={styles.welcomeDescription}>
                          {descriptionParts[1] || ""}
                        </h2>
                      </div>
                    ) : (
                      <div>
                        <h2 className={styles.customFont}>
                          {descriptionParts[0] || ""}
                        </h2>
                        <h3 className={styles.mb2}>
                          {descriptionParts[1] || ""}
                        </h3>
                      </div>
                    )}

                    <div className={styles.separator}>
                      <div className={styles.divider}>
                        <hr />
                      </div>
                    </div>

                    <p className={styles.buttonContainer}>
                      <button
                        className={styles.shopButton}
                        onClick={() => handleShopNow(banner.productId)}
                      >
                        Shop Now
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

