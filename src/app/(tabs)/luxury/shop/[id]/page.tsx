"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FiArrowLeft, FiHeart, FiShare2, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useProduct } from "@/lib/hooks/useProduct";
import { useProducts } from "@/lib/hooks/useProducts";
import { settingsService, type Brand, type Options } from "@/lib/services/settingsService";
import { variantService, type VariantEntity } from "@/lib/services/variantService";
import { collectionService } from "@/lib/services/collectionService";
import { Product } from "@/lib/services/productService";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { useWishlistStore } from "@/store/wishlistStore";
import { useProductQuery } from "@/lib/hooks/useProduct";
import { productService } from "@/lib/services/productService";
import { ProductCard } from "@/components/shopping/ProductCard";
import { Loader } from "@/components/common/Loader";
import { EmptyState } from "@/components/common/EmptyState";
import { SizeModal } from "@/components/shopping/Collection/SizeModal";
import { ImageModal } from "@/components/shopping/ProductDetail/ImageModal";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Zoom, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import Image from "next/image";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/zoom";
import "swiper/css/pagination";
import styles from "./styles.module.scss";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;
  const { width: deviceWidth } = usePlatform();
  const { items: wishlistItems } = useWishlistStore();

  const [selectedSize, setSelectedSize] = useState<{ size?: string; dimension?: string } | null>(null);
  const [selectedColor, setSelectedColor] = useState<{ color?: string; metal?: string } | null>(null);
  const [showDetails, setShowDetails] = useState<string>("description");
  const [shared, setShared] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const swiperRef = useRef<SwiperType | null>(null);
  const thumbnailRef = useRef<SwiperType | null>(null);

  // Fetch product
  const {
    data: product,
    isLoading: productLoading,
    error: productError,
  } = useProduct(productId);

  // Fetch brands
  const { data: brands = [] } = useQuery<Brand[]>({
    queryKey: ["brands"],
    queryFn: () => settingsService.getBrandList(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Fetch options
  const { data: options = [] } = useQuery<Options[]>({
    queryKey: ["options"],
    queryFn: () => settingsService.getOptions(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Get product variants
  const productVariants = product ? variantService.getVariants(product, options) : null;
  const isMultiVariant = productVariants?.isMultiVariant || false;

  // Get brand
  const brand = product ? collectionService.getProductBrand(product.brand || "", brands) : null;
  const brandName = brand?.name?.en || "";

  // Get colors
  const allColor = useMemo(() => {
    if (!product || !options || !options[0]?.colors) return [];
    const colorVariant = product.variants?.find((v: any) => v.name === "color");
    if (!colorVariant?.value) return [];
    return colorVariant.value
      .map((colorId: string) => options[0].colors?.find((c: any) => c._id === colorId))
      .filter(Boolean);
  }, [product, options]);

  // Get metals
  const allMetal = useMemo(() => {
    if (!product) return [];
    const metalVariant = product.variants?.find((v: any) => v.name === "metal");
    return metalVariant?.value || [];
  }, [product]);

  // Get related products
  const categoryIds = product?.categories || [];
  const {
    data: relatedProductsData,
    isLoading: relatedLoading,
  } = useProducts(
    {
      category: categoryIds[0],
      limit: 5,
    },
    {
      enabled: !!productId && categoryIds.length > 0,
    }
  );

  // Process related products
  const relatedProducts = useMemo(() => {
    if (!relatedProductsData?.products || !options || !brands || !productId) return [];
    return relatedProductsData.products
      .filter((p: Product) => p._id !== productId && !collectionService.isProductSold(p))
      .slice(0, 5)
      .map((p: Product) => {
        const variantEntity = variantService.getVariants(p, options);
        const brandEntity = collectionService.getProductBrand(p.brand || "", brands);
        return {
          ...p,
          variantEntity,
          brandEntity,
          brandName: brandEntity?.name?.en || "",
          isSold: collectionService.isProductSold(p),
        };
      });
  }, [relatedProductsData, options, brands, productId]);

  // Get condition
  const condition = useMemo(() => {
    if (!product || !options || !options[0]?.condition) return null;
    const conditions = (options[0].condition as any)?.en || options[0].condition;
    if (!Array.isArray(conditions)) return null;
    const conditionId = product.isDisplayedProduct ? 1 : product.conditionID || 0;
    const conditionItem = conditions[conditionId];
    if (conditionItem && typeof conditionItem === "object") {
      return {
        ...conditionItem,
        title: (conditionItem.title || "").replace("CONDITION", ""),
      };
    }
    return null;
  }, [product, options]);

  // Get detail points
  const detailPoints = useMemo(() => {
    if (!product?.langForms?.[0]?.description) return [];
    return product.langForms[0].description.split("->").filter(Boolean);
  }, [product]);

  const isWished = product ? collectionService.isWished(product._id) : false;
  const isSold = product ? collectionService.isProductSold(product) : false;

  // Handle size modal
  const handleOpenSizeModal = () => {
    setSizeModalOpen(true);
  };

  const handleCloseSizeModal = () => {
    setSizeModalOpen(false);
  };

  const handleSizeSelect = (sizeData: {
    size?: string;
    dimension?: string;
    color?: string;
    metal?: string;
  }) => {
    if (sizeData.size || sizeData.dimension) {
      setSelectedSize({ size: sizeData.size, dimension: sizeData.dimension });
    }
    if (sizeData.color || sizeData.metal) {
      setSelectedColor({ color: sizeData.color, metal: sizeData.metal });
    }
    setSizeModalOpen(false);
  };

  // Handle color modal (for desktop)
  const handleOpenColorModal = () => {
    // For desktop, open size modal with color selection
    setSizeModalOpen(true);
  };

  // Handle add to bag
  const handleAddToBag = async () => {
    if (!product) return;

    if (!isMultiVariant) {
      // Single variant - add directly
      await collectionService.addCart({ product });
      return;
    }

    // Multi-variant - check if size and color are selected
    if (!(selectedSize?.size || selectedSize?.dimension)) {
      handleOpenSizeModal();
      return;
    }
    if (!(selectedColor?.color || selectedColor?.metal)) {
      handleOpenColorModal();
      return;
    }

    // Both selected - add to cart
    await collectionService.addCart({
      product,
      size: selectedSize,
      variant: selectedColor,
    });
  };

  // Handle wishlist
  const handleWishlist = async () => {
    if (product) {
      await collectionService.wishIt(product);
    }
  };

  // Handle share
  const handleShare = () => {
    const productUrl = `${window.location.origin}/luxury/shop/${productId}`;
    navigator.clipboard.writeText(productUrl);
    setShared(true);
    setTimeout(() => setShared(false), 3000);
  };

  // Handle image open
  const handleOpenImage = (imageIndex: number) => {
    setCurrentImageIndex(imageIndex);
    setImageModalOpen(true);
  };

  // Handle thumbnail click
  const handleThumbnailClick = (index: number) => {
    swiperRef.current?.slideTo(index);
    setCurrentImageIndex(index);
  };

  // Handle slide change
  const handleSlideChange = (swiper: SwiperType) => {
    setCurrentImageIndex(swiper.activeIndex);
    thumbnailRef.current?.slideTo(swiper.activeIndex);
  };

  // Handle zoom change
  const handleZoomChange = (swiper: SwiperType, scale: number) => {
    setZoomActive(scale > 1);
  };

  const slidePrev = () => {
    swiperRef.current?.slidePrev();
  };

  const slideNext = () => {
    swiperRef.current?.slideNext();
  };

  const stripTitle = (fullTitle: string, brandName: string): string => {
    return collectionService.stripProductTitle(fullTitle, brandName);
  };

  if (productLoading) {
    return <Loader />;
  }

  if (productError || !product) {
    return (
      <EmptyState
        image="/assets/img/empty.png"
        title="Product not found"
        message="The product you're looking for doesn't exist"
      />
    );
  }

  const images = product.image || [];
  const displayTitle = brandName
    ? stripTitle(product.langForms?.[0]?.title || product.title, brandName)
    : product.langForms?.[0]?.title || product.title;

  return (
    <div className={styles.productDetail}>
      {/* Mobile View */}
      {deviceWidth < 768 && (
        <div className={styles.mobileView}>
          {/* Image Slider */}
          <div className={styles.imageSlider}>
            {zoomActive && <div className={styles.backdrop} />}
            <div className={styles.navBtn} onClick={slidePrev}>
              <FiChevronLeft />
            </div>
            <div className={styles.navBtn} onClick={slideNext}>
              <FiChevronRight />
            </div>
            <Swiper
              ref={swiperRef}
              modules={[Navigation, Zoom, Pagination]}
              spaceBetween={20}
              slidesPerView={1}
              zoom={{
                maxRatio: 5,
                toggle: false,
              }}
              pagination={{ clickable: true }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={handleSlideChange}
              onZoomChange={handleZoomChange}
              className={styles.productSwiper}
            >
              {images.map((img, i) => (
                <SwiperSlide key={i} className={styles.productSlide}>
                  <div
                    className="swiper-zoom-container"
                    onClick={() => handleOpenImage(i)}
                  >
                    <Image
                      src={img.link}
                      alt={product.title}
                      width={600}
                      height={600}
                      className={styles.productImage}
                      unoptimized
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Back Button */}
            <button className={styles.backFab} onClick={() => router.back()}>
              <FiArrowLeft />
            </button>

            {/* Wishlist Button */}
            <button
              className={styles.wishFab}
              onClick={handleWishlist}
              aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
            >
              <FiHeart className={isWished ? styles.filled : ""} />
            </button>
          </div>

          {/* Product Info */}
          <div className={styles.productInfo}>
            <div className={styles.titleRow}>
              {brandName && (
                <div className={styles.brandName}>{brandName.toUpperCase()}</div>
              )}
              <div className={styles.productName}>{displayTitle}</div>
              <div className={styles.price}>QAR {product.sellPrice}</div>
            </div>

            {/* Color/Size Row */}
            <div className={styles.colorSizeRow}>
              <div className={styles.colorCol}>
                <button className={styles.colorBtn} onClick={handleOpenColorModal}>
                  {allColor.length > 0 ? (
                    <>
                      {allColor.length === 1 ? (
                        <>
                          <span
                            className={styles.colorSwatch}
                            style={{ backgroundColor: allColor[0].value }}
                          />
                          <span>{allColor[0].en || allColor[0].name?.en || ""}</span>
                        </>
                      ) : (
                        <span>{allColor.length} Select color</span>
                      )}
                      {allColor.length > 1 && <FiChevronRight />}
                    </>
                  ) : allMetal.length > 0 ? (
                    <>
                      {allMetal.length === 1 ? (
                        <span>Metal: {allMetal[0]}</span>
                      ) : (
                        <span>{allMetal.length} Select metal</span>
                      )}
                      {allMetal.length > 1 && <FiChevronRight />}
                    </>
                  ) : null}
                </button>
              </div>
              <div className={styles.sizeCol}>
                {!isMultiVariant && (
                  <button className={styles.sizeBtn}>
                    {productVariants?.size && productVariants.size.length > 0 ? (
                      <span>Size: {productVariants.size[0]}</span>
                    ) : productVariants?.dimension && productVariants.dimension.length > 0 ? (
                      <span>Dimensions: {productVariants.dimension[0]}</span>
                    ) : null}
                  </button>
                )}
              </div>
            </div>

            {/* Buttons Row */}
            <div className={styles.btnsRow}>
              {isMultiVariant && (
                <button className={styles.sizeSelectBtn} onClick={handleOpenSizeModal}>
                  <span>
                    {selectedSize?.size
                      ? selectedSize.size
                      : selectedSize?.dimension
                      ? selectedSize.dimension
                      : "Select Size"}
                  </span>
                  <FiChevronRight />
                </button>
              )}
              <button
                className={styles.addToBagBtn}
                onClick={handleAddToBag}
                disabled={isSold}
              >
                Add to Bag
              </button>
            </div>

            {/* Wishlist/Share Row */}
            <div className={styles.wishShareRow}>
              <button className={styles.wishBtn} onClick={handleWishlist}>
                <FiHeart className={isWished ? styles.filled : ""} />
                <span>Add to Wishlist</span>
              </button>
              <button className={styles.shareBtn} onClick={handleShare}>
                <FiShare2 />
                <span>Share</span>
              </button>
            </div>
            {shared && (
              <div className={styles.sharedMsg}>Item is copied</div>
            )}
          </div>
        </div>
      )}

      {/* Desktop/Tablet View */}
      {deviceWidth >= 768 && (
        <div className={styles.desktopView}>
          <div className={styles.imageGrid}>
            {images.map((img, i) => (
              <div
                key={i}
                className={styles.imageCard}
                onClick={() => handleOpenImage(i)}
              >
                <Image
                  src={img.link}
                  alt={product.title}
                  width={600}
                  height={600}
                  className={styles.gridImage}
                  unoptimized
                />
              </div>
            ))}
          </div>

          <div className={styles.detailCol}>
            <div className={styles.detailColInner}>
              {/* Title Row */}
              <div className={styles.titleRow}>
                {brandName && (
                  <div className={styles.brandName}>{brandName.toUpperCase()}</div>
                )}
                <div className={styles.productNameRow}>
                  <span className={styles.productName}>{displayTitle}</span>
                  <button
                    className={styles.wishButton}
                    onClick={handleWishlist}
                    aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <FiHeart className={isWished ? styles.filled : ""} />
                  </button>
                </div>
                <div className={styles.price}>QAR {product.sellPrice}</div>
              </div>

              {/* Detail Buttons */}
              <div className={styles.detailButtons}>
                <button
                  className={styles.detailBtn}
                  onClick={() => setShowDetails("description")}
                >
                  Product detail
                </button>
                <button
                  className={styles.detailBtn}
                  onClick={() => setShowDetails("related")}
                >
                  Related products
                </button>
              </div>

              {/* Color/Size Selection */}
              <div className={styles.selectionRow}>
                <div className={styles.colorCol}>
                  <button className={styles.colorSelectBtn} onClick={handleOpenColorModal}>
                    {allColor.length > 0 ? (
                      <>
                        {allColor.length === 1 ? (
                          <>
                            <span
                              className={styles.colorSwatch}
                              style={{ backgroundColor: allColor[0].value }}
                            />
                            <span>{allColor[0].en || allColor[0].name?.en || ""}</span>
                          </>
                        ) : (
                          <span>{allColor.length} Select color</span>
                        )}
                        {allColor.length > 1 && <FiChevronRight />}
                      </>
                    ) : allMetal.length > 0 ? (
                      <>
                        {allMetal.length === 1 ? (
                          <span>Metal: {allMetal[0]}</span>
                        ) : (
                          <span>{allMetal.length} Select metal</span>
                        )}
                        {allMetal.length > 1 && <FiChevronRight />}
                      </>
                    ) : null}
                  </button>
                </div>

                <div className={styles.sizeCol}>
                  {isMultiVariant ? (
                    <button
                      className={styles.sizeSelectBtn}
                      onClick={handleOpenSizeModal}
                    >
                      {selectedSize?.size
                        ? selectedSize.size
                        : selectedSize?.dimension
                        ? selectedSize.dimension
                        : "Select Size"}
                      <FiChevronRight />
                    </button>
                  ) : (
                    <button className={styles.sizeBtn}>
                      {productVariants?.size && productVariants.size.length > 0 ? (
                        <span>Size: {productVariants.size[0]}</span>
                      ) : productVariants?.dimension && productVariants.dimension.length > 0 ? (
                        <span>Dimensions: {productVariants.dimension[0]}</span>
                      ) : null}
                    </button>
                  )}
                </div>
              </div>

              {/* Add to Bag Button */}
              <button
                className={styles.addToBagBtn}
                onClick={handleAddToBag}
                disabled={isSold}
              >
                Add to Bag
              </button>

              {/* Description/Related Content */}
              {showDetails === "description" && (
                <div className={styles.descriptionSection}>
                  {condition && condition.title && (
                    <div className={styles.conditionBlock}>
                      <button
                        className={styles.conditionTitle}
                        onClick={() => {
                          // TODO: Open condition modal
                        }}
                      >
                        <strong>{condition.title}</strong>
                      </button>
                      {condition.description && (
                        <div className={styles.conditionDetails}>
                          {condition.description}
                        </div>
                      )}
                    </div>
                  )}
                  {detailPoints.length > 0 && (
                    <ul className={styles.detailList}>
                      {detailPoints.map((point, i) => (
                        <li key={i}>{point.trim()}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {showDetails === "related" && (
                <div className={styles.relatedSection}>
                  <h3 className={styles.relatedTitle}>Related Products</h3>
                  <div className={styles.relatedGrid}>
                    {relatedProducts.map((relatedProduct: any) => (
                      <ProductCard
                        key={relatedProduct._id}
                        product={relatedProduct}
                        variantEntity={relatedProduct.variantEntity}
                        brandName={relatedProduct.brandName}
                        isSold={relatedProduct.isSold}
                        isGrid={true}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Related Products Section (Mobile) */}
      {deviceWidth < 768 && relatedProducts.length > 0 && (
        <div className={styles.relatedSection}>
          <h3 className={styles.relatedTitle}>Related Products</h3>
          <div className={styles.relatedGrid}>
            {relatedProducts.map((relatedProduct: any) => (
              <ProductCard
                key={relatedProduct._id}
                product={relatedProduct}
                variantEntity={relatedProduct.variantEntity}
                brandName={relatedProduct.brandName}
                isSold={relatedProduct.isSold}
                isGrid={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Size Modal */}
      {product && (
        <SizeModal
          isOpen={sizeModalOpen}
          onClose={handleCloseSizeModal}
          product={product}
          options={options}
          deviceWidth={deviceWidth}
          fromCollection={false}
          onSelect={handleSizeSelect}
        />
      )}

      {/* Image Modal */}
      <ImageModal
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        images={images}
        initialIndex={currentImageIndex}
      />
    </div>
  );
}

