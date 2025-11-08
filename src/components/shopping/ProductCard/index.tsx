"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Zoom } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { FiChevronLeft, FiChevronRight, FiHeart } from "react-icons/fi";
import { Product } from "@/lib/services/productService";
import { VariantEntity } from "@/lib/services/variantService";
import { collectionService } from "@/lib/services/collectionService";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { useWishlistStore } from "@/store/wishlistStore";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/zoom";
import styles from "./styles.module.scss";

interface ProductCardProps {
  product: Product;
  variantEntity?: VariantEntity;
  brandName?: string;
  isSold?: boolean;
  isGrid?: boolean;
  selectedSize?: { size?: string; dimension?: string };
  selectedColor?: { color?: string; metal?: string };
  onSizeSelect?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onWishlistToggle?: (product: Product) => void;
  lastSeen?: boolean;
}

export function ProductCard({
  product,
  variantEntity,
  brandName,
  isSold = false,
  isGrid = true,
  selectedSize,
  selectedColor,
  onSizeSelect,
  onAddToCart,
  onWishlistToggle,
  lastSeen = false,
}: ProductCardProps) {
  const router = useRouter();
  const { width: deviceWidth } = usePlatform();
  const { items: wishlistItems } = useWishlistStore();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const swiperRef = useRef<SwiperType | null>(null);

  const isWished = collectionService.isWished(product._id);
  const images = product.image || [];
  const hasMultipleImages = images.length > 1;

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onWishlistToggle) {
      onWishlistToggle(product);
    } else {
      await collectionService.wishIt(product);
    }
  };

  const handleProductClick = () => {
    router.push(`/luxury/shop/${product._id}`);
  };

  const handleSizeSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSizeSelect) {
      onSizeSelect(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      collectionService.addCart({
        product,
        size: selectedSize,
        variant: selectedColor,
      });
    }
  };

  const slidePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    swiperRef.current?.slidePrev();
  };

  const slideNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    swiperRef.current?.slideNext();
  };

  const displayTitle = brandName
    ? collectionService.stripProductTitle(product.langForms?.[0]?.title || product.title, brandName)
    : product.langForms?.[0]?.title || product.title;

  // Grid View (mobile, tablet, desktop)
  if (isGrid) {
    return (
      <div
        className={`${styles.productCard} ${isSold ? styles.sold : ""} ${
          lastSeen ? styles.lastSeen : ""
        } ${isHovered && deviceWidth > 1024 ? styles.zoom : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isSold && <div className={styles.soldOut}>Sold out</div>}
        
        <div className={styles.productCardContent} onClick={handleProductClick}>
          {/* Mobile/Tablet: Single image */}
          {deviceWidth < 1025 && (
            <div className={styles.imageFab}>
              {images[0] && (
                <Image
                  src={images[0].link}
                  alt={product.title}
                  width={400}
                  height={400}
                  className={styles.productImage}
                  unoptimized
                />
              )}
            </div>
          )}

          {/* Desktop: Image carousel with zoom */}
          {deviceWidth >= 1025 && hasMultipleImages && (
            <div className={styles.imageCarousel}>
              <button
                className={`${styles.navBtn} ${styles.leftNav}`}
                onClick={slidePrev}
                aria-label="Previous image"
              >
                <FiChevronLeft />
              </button>
              <button
                className={`${styles.navBtn} ${styles.rightNav}`}
                onClick={slideNext}
                aria-label="Next image"
              >
                <FiChevronRight />
              </button>
              <Swiper
                modules={[Navigation, Zoom]}
                spaceBetween={0}
                slidesPerView={1}
                zoom={{
                  maxRatio: 2,
                }}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => setCurrentImageIndex(swiper.activeIndex)}
                className={styles.productSwiper}
              >
                {images.map((img, idx) => (
                  <SwiperSlide key={idx} className={styles.productSlide}>
                    <div className="swiper-zoom-container">
                      <Image
                        src={img.link}
                        alt={product.title}
                        width={400}
                        height={400}
                        className={styles.productImage}
                        unoptimized
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}

          {/* Desktop: Single image without carousel */}
          {deviceWidth >= 1025 && !hasMultipleImages && images[0] && (
            <div className={styles.imageContainer}>
              <Image
                src={images[0].link}
                alt={product.title}
                width={400}
                height={400}
                className={styles.productImage}
                unoptimized
              />
            </div>
          )}

          {/* Displayed product badge */}
          {product.isDisplayedProduct && (
            <div className={styles.displayedFab}>
              <div className={styles.resellRow}>
                <button className={styles.resellButton}>Never Used</button>
              </div>
            </div>
          )}

          {/* Wishlist button */}
          <div className={styles.wishFab}>
            <button
              className={styles.wishButton}
              onClick={handleWishlistToggle}
              aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
            >
              <FiHeart className={isWished ? styles.filled : ""} />
            </button>
          </div>

          {/* Add to bag button (desktop only) */}
          {deviceWidth > 1024 && !isSold && (
            <div className={styles.addBagFab}>
              <button className={styles.addBagButton} onClick={handleSizeSelect}>
                Buy Now
              </button>
            </div>
          )}
        </div>

        <div className={styles.productFooter}>
          <div className={styles.titleRow}>
            <div>
              {brandName && (
                <div className={styles.brandName}>{brandName.toUpperCase()}</div>
              )}
              <div className={styles.productName}>{displayTitle}</div>
              {variantEntity && !variantEntity.isMultiVariant && (
                <div className={styles.variants}>
                  {variantEntity.size && variantEntity.size.length > 0 && (
                    <span>Size: {variantEntity.size[0]}</span>
                  )}
                  {variantEntity.dimension && variantEntity.dimension.length > 0 && (
                    <span>{variantEntity.dimension[0]}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className={styles.priceRow}>
            <div className={styles.price}>QAR {product.sellPrice}</div>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div
      className={`${styles.productCard} ${styles.listView} ${isSold ? styles.sold : ""} ${
        lastSeen ? styles.lastSeen : ""
      }`}
    >
      {isSold && <div className={styles.soldOut}>Sold out</div>}
      
      <div className={styles.productCardContent}>
        <button
          className={`${styles.navBtn} ${styles.leftNav}`}
          onClick={slidePrev}
          aria-label="Previous image"
        >
          <FiChevronLeft />
        </button>
        <button
          className={`${styles.navBtn} ${styles.rightNav}`}
          onClick={slideNext}
          aria-label="Next image"
        >
          <FiChevronRight />
        </button>

        <Swiper
          modules={[Navigation]}
          spaceBetween={20}
          slidesPerView={1}
          pagination={{ clickable: true }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onClick={handleProductClick}
          className={styles.productSwiper}
        >
          {images.map((img, idx) => (
            <SwiperSlide key={idx} className={styles.productSlide}>
              <Image
                src={img.link}
                alt={product.title}
                width={400}
                height={400}
                className={styles.productImage}
                unoptimized
              />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Displayed product badge */}
        {product.isDisplayedProduct && (
          <div className={styles.displayedFab}>
            <div className={styles.resellRow}>
              <button className={styles.resellButton}>Never Used</button>
            </div>
          </div>
        )}

        {/* Wishlist button */}
        <div className={styles.wishFab}>
          <button
            className={styles.wishButton}
            onClick={handleWishlistToggle}
            aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          >
            <FiHeart className={isWished ? styles.filled : ""} />
          </button>
        </div>
      </div>

      <div className={styles.productFooter}>
        <div className={styles.titleRow}>
          <div>
            {brandName && (
              <div className={styles.brandName}>{brandName.toUpperCase()}</div>
            )}
            <div className={styles.productName}>{displayTitle}</div>
            {variantEntity && !variantEntity.isMultiVariant && (
              <div className={styles.variants}>
                {variantEntity.size && variantEntity.size.length > 0 && (
                  <span>Size: {variantEntity.size[0]}</span>
                )}
                {variantEntity.dimension && variantEntity.dimension.length > 0 && (
                  <span>{variantEntity.dimension[0]}</span>
                )}
              </div>
            )}
            <div className={styles.price}>QAR {product.sellPrice}</div>
          </div>
        </div>
        <div className={styles.btnsRow}>
          {variantEntity?.isMultiVariant && (
            <div className={styles.sizeCol}>
              <button className={`${styles.shopBtn} ${styles.sizeBtn}`} onClick={handleSizeSelect}>
                <span>
                  {selectedSize?.size
                    ? selectedSize.size
                    : selectedSize?.dimension
                    ? selectedSize.dimension
                    : "Select Size"}
                </span>
                <FiChevronRight />
              </button>
            </div>
          )}
          <div className={variantEntity?.isMultiVariant ? styles.buttonCol : styles.fullCol}>
            <button className={styles.shopBtn} onClick={handleAddToCart} disabled={isSold}>
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

