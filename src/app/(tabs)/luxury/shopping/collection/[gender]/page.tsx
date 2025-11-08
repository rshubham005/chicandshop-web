"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import { settingsService, type AppSettings, type Category, type Brand, type Gender } from "@/lib/services/settingsService";
import { Loader } from "@/components/common/Loader";
import "swiper/css";
import "swiper/css/navigation";
import styles from "./styles.module.scss";

// Gender index mapping
const GENDER_INDEX_MAP: Record<string, { index: number; imageIndex: number }> = {
  women: { index: 0, imageIndex: 3 },
  men: { index: 1, imageIndex: 7 },
  girl: { index: 2, imageIndex: 11 },
  boy: { index: 3, imageIndex: 15 },
  lifestyle: { index: 4, imageIndex: 19 },
};

interface BrandItem {
  id: string;
  name: string;
  image: string;
}

export default function ShoppingPage() {
  const params = useParams();
  const router = useRouter();
  const gender = (params?.gender as string) || "women";

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [commonBrands, setCommonBrands] = useState<BrandItem[]>([]);
  const [filterTerm, setFilterTerm] = useState("");
  const [brandSearchFocus, setBrandSearchFocus] = useState(false);
  const [bannerData, setBannerData] = useState<{
    title: string;
    highlight: string;
    image: string;
    color: string;
  } | null>(null);
  const [sectionData, setSectionData] = useState<{
    secILTitle: string;
    secILHighlight: string;
    secILImage: string;
    secIRTTitle: string;
    secIRTHighlight: string;
    secIRTImage: string;
    secIRTCategory: string;
    secIRBTitle: string;
    secIRBHighlight: string;
    secIRBImage: string;
    secIRBCategory: string;
  } | null>(null);

  const categorySwiperRef = useRef<SwiperType | null>(null);
  const brandSwiperRef = useRef<SwiperType | null>(null);

  // Fetch app settings
  const { data: appSettings, isLoading: settingsLoading } = useQuery<AppSettings>({
    queryKey: ["app-settings"],
    queryFn: () => settingsService.getSettings(),
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });

  // Fetch genders
  const { data: genderList = [] } = useQuery<Gender[]>({
    queryKey: ["genders"],
    queryFn: () => settingsService.getGenders(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Fetch main categories
  const { data: mainCategories = [] } = useQuery<Category[]>({
    queryKey: ["categories-lvl0"],
    queryFn: () => settingsService.getCategoriesLvl0(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Fetch brands
  const { data: storedBrands = [] } = useQuery<Brand[]>({
    queryKey: ["brands"],
    queryFn: () => settingsService.getBrandList(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Set up data based on gender
  useEffect(() => {
    if (!appSettings || !genderList || !mainCategories) return;

    const genderConfig = GENDER_INDEX_MAP[gender] || GENDER_INDEX_MAP.women;
    const genderId = genderList.find(
      (g) => g.name.toLowerCase() === gender
    )?.id;

    if (!genderId) return;

    // Set banner data
    const genderPage = appSettings.genderPages?.[genderConfig.index];
    if (genderPage) {
      const bannerDesc = genderPage.bannerDesc?.split("-") || [];
      setBannerData({
        title: bannerDesc[0] || "",
        highlight: bannerDesc[1] || "",
        image: appSettings.images?.[genderConfig.imageIndex]?.link || "",
        color: genderPage.bannerColor || "",
      });

      // Set section data
      const secILDesc = genderPage.secILDesc?.split("-") || [];
      const secIRTDesc = genderPage.secIRTDesc?.split("-") || [];
      const secIRBDesc = genderPage.secIRBDesc?.split("-") || [];

      setSectionData({
        secILTitle: secILDesc[0] || "",
        secILHighlight: secILDesc[1] || "",
        secILImage: appSettings.images?.[genderConfig.imageIndex + 1]?.link || "",
        secIRTTitle: secIRTDesc[0] || "",
        secIRTHighlight: secIRTDesc[1] || "",
        secIRTImage: appSettings.images?.[genderConfig.imageIndex + 2]?.link || "",
        secIRTCategory: genderPage.secIRTCategory || "",
        secIRBTitle: secIRBDesc[0] || "",
        secIRBHighlight: secIRBDesc[1] || "",
        secIRBImage: appSettings.images?.[genderConfig.imageIndex + 3]?.link || "",
        secIRBCategory: genderPage.secIRBCategory || "",
      });
    }

    // Set categories for gender
    const genderCategories = mainCategories.filter(
      (c) => c.genderId === genderId
    );
    setCategories(genderCategories);

    // Set brands
    const brandItems: BrandItem[] = storedBrands.map((brand) => ({
      id: brand._id || brand.id || "",
      name: brand.name?.en || "",
      image: brand.image || "",
    }));

    setBrands(brandItems);
    const brandsWithImages = brandItems.filter((b) => b.image);
    brandsWithImages.push({
      id: "",
      name: "See All",
      image: "/assets/icon/forward-arrow.png",
    });
    setCommonBrands(brandsWithImages);
  }, [appSettings, genderList, mainCategories, storedBrands, gender]);

  const handleOpenProduct = (colSide: number) => {
    switch (colSide) {
      case 0:
        router.push(`/luxury/shopping/collection/${gender}/all`);
        break;
      case 1:
        if (sectionData?.secIRTCategory) {
          router.push(
            `/luxury/shopping/collection/${gender}/${sectionData.secIRTCategory}`
          );
        }
        break;
      case 2:
        if (sectionData?.secIRBCategory) {
          router.push(
            `/luxury/shopping/collection/${gender}/${sectionData.secIRBCategory}`
          );
        }
        break;
    }
  };

  const handleOpenCategory = (category: Category) => {
    router.push(`/luxury/shopping/collection/${gender}/${category._id || category.id}`);
  };

  const handleOpenBrand = (brand: BrandItem) => {
    if (!brand.id) {
      // See All
      router.push(`/luxury/shopping/brand/${gender}`);
      return;
    }
    router.push(`/luxury/shopping/brand/${gender}/${brand.id}`);
  };

  const slidePrev = () => {
    categorySwiperRef.current?.slidePrev();
  };

  const slideNext = () => {
    categorySwiperRef.current?.slideNext();
  };

  const filteredBrands = filterTerm
    ? brands.filter((brand) =>
        brand.name.toLowerCase().includes(filterTerm.toLowerCase())
      )
    : [];

  if (settingsLoading || !appSettings || !bannerData || !sectionData) {
    return <Loader />;
  }

  return (
    <div className={styles.shoppingPage}>
      {/* Banner Section */}
      <div className={styles.banner}>
        <div
          className={styles.bannerSlide}
          style={{ backgroundColor: bannerData.color || "transparent" }}
        >
          <div className={styles.slideContent}>
            <div className={styles.myCard}>
              <div className={styles.colImgLeft}>
                {bannerData.image && (
                  <Image
                    src={bannerData.image}
                    alt={bannerData.highlight}
                    width={600}
                    height={400}
                    className={styles.bannerImage}
                    unoptimized
                  />
                )}
              </div>
            </div>
            <div className={styles.myOverlay}>
              <div className={styles.overlayContainer}>
                <h6 className={styles.subTitle}>{bannerData.title}</h6>
                <h1>{bannerData.highlight}</h1>
                <div className={styles.portoSeparator}>
                  <div className={styles.divider}>
                    <hr />
                  </div>
                </div>
                <p className={styles.buttonWrapper}>
                  <button
                    className={styles.shopNowButton}
                    onClick={() => handleOpenProduct(0)}
                  >
                    Shop Now
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Grid */}
      <div className={styles.sectionGrid}>
        {/* Two-column section */}
        <section className={styles.homeBlock}>
          <div
            className={styles.colLeft}
            onClick={() => handleOpenProduct(0)}
            style={{ cursor: "pointer" }}
          >
            <div className={styles.scalingSubheadlineWrapper}>
              <h4>{sectionData.secILTitle}</h4>
            </div>
            <div className={styles.scalingHeadlineWrapper}>
              <h1>{sectionData.secILHighlight}</h1>
            </div>
            <div className={styles.imageButtonWrapper}>
              {sectionData.secILImage && (
                <Image
                  src={sectionData.secILImage}
                  alt={sectionData.secILHighlight}
                  width={500}
                  height={400}
                  className={styles.sectionImage}
                  unoptimized
                />
              )}
              <div className={styles.buttonWrapper}>
                <button className={styles.menuBtn}>SHOP NOW</button>
              </div>
            </div>
          </div>
          <div className={styles.colRight}>
            <div
              className={styles.colsetSubblock}
              onClick={() => handleOpenProduct(1)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.scalingSubheadlineWrapper}>
                <h4>{sectionData.secIRTTitle}</h4>
              </div>
              <div className={styles.scalingHeadlineWrapper}>
                <h1>{sectionData.secIRTHighlight}</h1>
              </div>
              <div className={styles.imageButtonWrapper}>
                {sectionData.secIRTImage && (
                  <Image
                    src={sectionData.secIRTImage}
                    alt={sectionData.secIRTHighlight}
                    width={300}
                    height={200}
                    className={styles.sectionImage}
                    unoptimized
                  />
                )}
                <div className={styles.buttonWrapper}>
                  <button className={styles.menuBtn}>SHOP NOW</button>
                </div>
              </div>
            </div>
            <div
              className={styles.colsetSubblock}
              onClick={() => handleOpenProduct(2)}
              style={{ cursor: "pointer" }}
            >
              <div className={styles.scalingSubheadlineWrapper}>
                <h4>{sectionData.secIRBTitle}</h4>
              </div>
              <div className={styles.scalingHeadlineWrapper}>
                <h1>{sectionData.secIRBHighlight}</h1>
              </div>
              <div className={styles.imageButtonWrapper}>
                {sectionData.secIRBImage && (
                  <Image
                    src={sectionData.secIRBImage}
                    alt={sectionData.secIRBHighlight}
                    width={300}
                    height={200}
                    className={styles.sectionImage}
                    unoptimized
                  />
                )}
                <div className={styles.buttonWrapper}>
                  <button className={styles.menuBtn}>SHOP NOW</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Section */}
        <div className={styles.categoryTitleRow}>
          <h2>SHOP BY CATEGORY</h2>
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
            slidesPerView={6}
            breakpoints={{
              300: { slidesPerView: 1, slidesPerGroup: 1 },
              600: { slidesPerView: 2, slidesPerGroup: 1 },
              900: { slidesPerView: 3, slidesPerGroup: 1 },
              1200: { slidesPerView: 4, slidesPerGroup: 1 },
              1500: { slidesPerView: 5, slidesPerGroup: 1 },
            }}
            onSwiper={(swiper) => {
              categorySwiperRef.current = swiper;
            }}
            className={styles.categorySwiper}
          >
            {categories.map((category) => (
              <SwiperSlide
                key={category._id || category.id}
                className={styles.categorySlide}
              >
                <div
                  className={styles.categoryCard}
                  onClick={() => handleOpenCategory(category)}
                >
                  <div className={styles.categoryCardContent}>
                    {category.image && (
                      <Image
                        src={category.image}
                        alt={category.name?.en || "Category"}
                        width={200}
                        height={200}
                        className={styles.categoryImage}
                        unoptimized
                      />
                    )}
                  </div>
                  <h3>SHOP {category.name?.en?.toUpperCase() || ""}</h3>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Brand Section */}
        <div className={styles.brandTitleRow}>
          <div className={styles.rowTitle}>
            <h2>
              LOOKING FOR YOUR FAVORITE BRAND<span>?</span>
            </h2>
          </div>
          <div className={styles.brandSearchCol}>
            <div className={styles.searchInputWrapper}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="search"
                value={filterTerm}
                onChange={(e) => setFilterTerm(e.target.value)}
                onFocus={() => setBrandSearchFocus(true)}
                onBlur={() => setTimeout(() => setBrandSearchFocus(false), 1000)}
                placeholder="Search Brands"
                className={styles.searchInput}
              />
            </div>
          </div>
          {brandSearchFocus && filterTerm && (
            <div className={styles.brandsListCol}>
              <ul className={styles.brandsList}>
                {filteredBrands.map((brand) => (
                  <li
                    key={brand.id}
                    className={styles.brandItem}
                    onClick={() => handleOpenBrand(brand)}
                  >
                    <span>{brand.name}</span>
                    {brand.image && (
                      <Image
                        src={brand.image}
                        alt={brand.name}
                        width={100}
                        height={100}
                        className={styles.brandItemImage}
                        unoptimized
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className={styles.brandRow}>
          <Swiper
            modules={[Autoplay]}
            spaceBetween={1}
            slidesPerView={12}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            breakpoints={{
              300: { slidesPerView: 3, slidesPerGroup: 1 },
              600: { slidesPerView: 5, slidesPerGroup: 1 },
              900: { slidesPerView: 7, slidesPerGroup: 1 },
              1200: { slidesPerView: 10, slidesPerGroup: 1 },
              1500: { slidesPerView: 12, slidesPerGroup: 1 },
            }}
            className={styles.brandSwiper}
          >
            {commonBrands.map((brand) => (
              <SwiperSlide
                key={brand.id || brand.name}
                className={styles.brandSlide}
                onClick={() => handleOpenBrand(brand)}
              >
                <div className={styles.brandCard}>
                  <div className={styles.brandCardContent}>
                    {brand.image && (
                      <Image
                        src={brand.image}
                        alt={brand.name}
                        width={120}
                        height={120}
                        className={styles.brandImage}
                        unoptimized
                      />
                    )}
                  </div>
                  <h3>{brand.name.toUpperCase()}</h3>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
}

