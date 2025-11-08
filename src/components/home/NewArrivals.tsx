"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { settingsService, type AppSettings } from "@/lib/services/settingsService";
import { productService, type Product } from "@/lib/services/productService";
import Image from "next/image";
import "swiper/css";
import "swiper/css/autoplay";
import styles from "./NewArrivals.module.scss";

export function NewArrivals() {
  const router = useRouter();
  const { width: deviceWidth } = usePlatform();

  // Fetch settings for new arrivals product IDs
  const { data: settings } = useQuery<AppSettings>({
    queryKey: ["settings"],
    queryFn: () => settingsService.getSettings(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Get product IDs from settings
  const productIds = useMemo(() => {
    if (!settings?.welcomeNewArrivals) return [];
    return settings.welcomeNewArrivals.map((item: any) => item.productID);
  }, [settings]);

  // Fetch product details for each ID
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["newArrivals", productIds],
    queryFn: async () => {
      if (productIds.length === 0) return [];
      const productPromises = productIds.map((id: string) =>
        productService.getProductById(id).catch(() => null)
      );
      const results = await Promise.all(productPromises);
      return results.filter((p): p is Product => p !== null);
    },
    enabled: productIds.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Get image count based on device width
  const getImageCount = (images: Array<{ link: string }>): Array<{ link: string }> => {
    if (!images || images.length === 0) return [];
    if (deviceWidth <= 991) {
      // Only two images at index 1 and 2
      return images.slice(1, 3);
    } else if (deviceWidth > 991 && deviceWidth < 1282) {
      // 1,2,3,4
      return images.slice(1, 5);
    } else {
      // 1,2,3,4,5,6
      return images.slice(1, 7);
    }
  };

  const handleProductClick = (productId: string) => {
    router.push(`/luxury/shop/${productId}`);
  };

  if (isLoading || products.length === 0) {
    return null;
  }

  return (
    <div className={styles.newArrivalsSection}>
      {/* Static Section Title */}
      <div className={styles.categoryTitleRow}>
        <h2 className={styles.categoryTitle} style={{marginTop: "34px", marginBottom: "15px"}}>NEW ARRIVALS</h2>
      </div>

      <div className={styles.instaRow}>
        <Swiper
          modules={[Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          grabCursor={true}
          pagination={false}
          className={styles.newArrivalSwiper}
        >
          {products.map((product) => {
            const additionalImages = getImageCount(product.image || []);

            return (
              <SwiperSlide key={product._id || product.id} className={styles.newArrivalSlide}>
                <div
                  className={styles.productGrid}
                  onClick={() => handleProductClick(product._id || product.id || "")}
                >
                  {/* Large main image */}
                  <div className={styles.bigImgCol}>
                    <div className={styles.imageWrapper}>
                      {product.image?.[0] && (
                        <Image
                          src={product.image[0].link}
                          alt={product.title || "Product"}
                          width={600}
                          height={600}
                          className={styles.bigImg}
                          unoptimized
                        />
                      )}
                    </div>
                  </div>

                  {/* Grid of smaller images */}
                  <div className={styles.smallImgCol}>
                    <div className={styles.smallImgGrid}>
                      {additionalImages.map((img, index) => (
                        <div key={index} className={styles.smallImgSubcol}>
                          <div className={styles.imageWrapper}>
                            <Image
                              src={img.link}
                              alt={`${product.title} ${index + 2}`}
                              width={300}
                              height={300}
                              className={styles.smallImg}
                              unoptimized
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </div>
  );
}

