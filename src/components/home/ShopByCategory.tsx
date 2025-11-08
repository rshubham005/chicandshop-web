"use client";

import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { settingsService, type Category } from "@/lib/services/settingsService";
import Image from "next/image";
import "swiper/css";
import "swiper/css/navigation";
import styles from "./ShopByCategory.module.scss";

export function ShopByCategory() {
  const router = useRouter();
  const swiperRef = useRef<SwiperType | null>(null);

  // Fetch common categories from API
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["commonCategories"],
    queryFn: () => settingsService.getCommonCategoryList(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const handleCategoryClick = (categoryName: string) => {
    // Remove '/' from category name if present
    const cleanName = categoryName.includes("/") 
      ? categoryName.replace("/", "") 
      : categoryName;
    router.push(`/luxury/shopping/designer/${cleanName}`);
  };

  const slidePrev = () => {
    swiperRef.current?.slidePrev();
  };

  const slideNext = () => {
    swiperRef.current?.slideNext();
  };

  if (isLoading || categories.length === 0) {
    return null;
  }

  return (
    <div className={styles.categorySection}>
      {/* Static Section Title */}
      <div className={styles.categoryTitleRow}>
        <h2 className={styles.categoryTitle} style={{marginTop: "34px", marginBottom: "15px"}}>SHOP BY CATEGORY</h2>
      </div>

      <div className={styles.categoryRow}>
        <button
          className={`${styles.slideBtn} ${styles.slideLeftBtn}`}
          onClick={slidePrev}
          aria-label="Previous categories"
        >
          <FiChevronLeft />
        </button>

        <button
          className={`${styles.slideBtn} ${styles.slideRightBtn}`}
          onClick={slideNext}
          aria-label="Next categories"
        >
          <FiChevronRight />
        </button>

        <Swiper
          modules={[Navigation]}
          spaceBetween={5}
          slidesPerView={1}
          grabCursor={true}
          breakpoints={{
            300: {
              slidesPerView: 1,
              slidesPerGroup: 1,
            },
            600: {
              slidesPerView: 2,
              slidesPerGroup: 1,
            },
            900: {
              slidesPerView: 3,
              slidesPerGroup: 1,
            },
            1200: {
              slidesPerView: 4,
              slidesPerGroup: 1,
            },
            1500: {
              slidesPerView: 5,
              slidesPerGroup: 1,
            },
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          className={styles.categorySwiper}
        >
          {categories.map((category) => (
            <SwiperSlide key={category._id || category.id} className={styles.categorySlide}>
              <div
                className={styles.categoryCard}
                onClick={() => handleCategoryClick(category.name.en)}
              >
                {category.image && (
                  <div className={styles.categoryImageWrapper}>
                    <Image
                      src={category.image}
                      alt={category.name.en || "Category"}
                      width={300}
                      height={300}
                      className={styles.categoryImage}
                      unoptimized
                    />
                  </div>
                )}
                <h3 className={styles.categoryName}>
                  SHOP {category.name.en.toUpperCase()}
                </h3>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}

