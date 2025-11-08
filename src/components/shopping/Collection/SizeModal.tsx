"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FiX, FiCheck, FiShare2, FiHeart } from "react-icons/fi";
import { Modal } from "@/components/common/Modal";
import { Product } from "@/lib/services/productService";
import { Options } from "@/lib/services/settingsService";
import { variantService } from "@/lib/services/variantService";
import { collectionService } from "@/lib/services/collectionService";
import { useWishlistStore } from "@/store/wishlistStore";
import styles from "./SizeModal.module.scss";

interface SizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  options: Options[];
  deviceWidth: number;
  fromCollection?: boolean;
  onSelect?: (sizeData: {
    size?: string;
    dimension?: string;
    color?: string;
    metal?: string;
  }) => void;
}

export function SizeModal({
  isOpen,
  onClose,
  product,
  options,
  deviceWidth,
  fromCollection = false,
  onSelect,
}: SizeModalProps) {
  const router = useRouter();
  const { items: wishlistItems } = useWishlistStore();
  const [selectedVariants, setSelectedVariants] = useState<{
    size?: string;
    dimension?: string;
    color?: string;
    metal?: string;
  }>({});
  const [sizes, setSizes] = useState<string[]>([]);
  const [dimensions, setDimensions] = useState<string[]>([]);
  const [colors, setColors] = useState<Array<{ obj: any[]; sold: boolean }>>([]);
  const [metals, setMetals] = useState<Array<{ obj: string; sold: boolean }>>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [shared, setShared] = useState(false);
  const [soldSizes, setSoldSizes] = useState<string[]>([]);
  const [soldDimensions, setSoldDimensions] = useState<string[]>([]);
  const [soldColors, setSoldColors] = useState<string[]>([]);
  const [soldMetals, setSoldMetals] = useState<string[]>([]);
  const [isMultiVariant, setIsMultiVariant] = useState(false);

  const isWished = collectionService.isWished(product._id);

  // Initialize variants
  useEffect(() => {
    if (isOpen && product) {
      initializeVariants();
    }
  }, [isOpen, product]);

  const initializeVariants = () => {
    const variants = product.variants || [];
    const sold = product.sold || [];
    const colorVariants = options[0]?.colors || [];

    // Extract sold variants
    sold.forEach((sell: any) => {
      if (sell.stockQty === 0 && sell.variants) {
        sell.variants.forEach((variant: any) => {
          const variantName = variant.name;
          switch (variantName) {
            case "size":
              setSoldSizes((prev) => [...prev, variant.value]);
              break;
            case "dimension":
              setSoldDimensions((prev) => [...prev, variant.value]);
              break;
            case "color":
              setSoldColors((prev) => [...prev, variant.value]);
              break;
            case "metal":
              setSoldMetals((prev) => [...prev, variant.value.toLowerCase()]);
              break;
          }
        });
      }
    });

    // Extract available variants
    const variantSizes: string[] = [];
    const variantDimensions: string[] = [];
    const variantColors: Array<{ obj: any[]; sold: boolean }> = [];
    const variantMetals: Array<{ obj: string; sold: boolean }> = [];

    variants.forEach((variant: any) => {
      const variantName = variant.name;
      switch (variantName) {
        case "size":
          variant.value.forEach((size: string) => {
            if (!variantSizes.includes(size)) {
              variantSizes.push(size);
            }
          });
          break;
        case "dimension":
          variant.value.forEach((dimension: string) => {
            if (!variantDimensions.includes(dimension)) {
              variantDimensions.push(dimension);
            }
          });
          break;
        case "color":
          variant.value.forEach((colorId: string) => {
            const color = colorVariants.find((c: any) => c._id === colorId);
            if (color) {
              const found = soldColors.includes(colorId);
              variantColors.push({ obj: [color], sold: found });
            }
          });
          break;
        case "metal":
          variant.value.forEach((metal: string) => {
            const found = soldMetals.includes(metal.toLowerCase());
            variantMetals.push({ obj: metal, sold: found });
          });
          break;
      }
    });

    setSizes(variantSizes);
    setDimensions(variantDimensions);
    setColors(variantColors);
    setMetals(variantMetals);

    const isMulti =
      variantSizes.length > 1 ||
      variantDimensions.length > 1 ||
      variantColors.length > 1 ||
      variantMetals.length > 1;
    setIsMultiVariant(isMulti);
  };

  const handleSelectVariant = (
    variantType: "size" | "dimension" | "color" | "metal",
    value: any,
    index: number
  ) => {
    setSelectedVariants((prev) => {
      const newVariants = { ...prev };

      if (variantType === "size") {
        if (prev.size === value) {
          delete newVariants.size;
        } else {
          newVariants.size = value;
          // Also set corresponding dimension if available
          if (product.variants && product.variants[1]?.value?.[index]) {
            newVariants.dimension = product.variants[1].value[index];
          }
        }
      } else if (variantType === "dimension") {
        if (prev.dimension === value) {
          delete newVariants.dimension;
        } else {
          newVariants.dimension = value;
          // Also set corresponding size if available
          if (product.variants && product.variants[0]?.value?.[index]) {
            newVariants.size = product.variants[0].value[index];
          }
        }
      } else if (variantType === "color") {
        if (prev.color === value) {
          delete newVariants.color;
        } else {
          newVariants.color = value;
        }
      } else if (variantType === "metal") {
        if (prev.metal === value) {
          delete newVariants.metal;
        } else {
          newVariants.metal = value;
        }
      }

      return newVariants;
    });

    // Auto-close on mobile/tablet after selection
    if (deviceWidth < 768) {
      if (
        (variantType === "size" || variantType === "dimension") &&
        (selectedVariants.color || selectedVariants.metal)
      ) {
        setTimeout(() => {
          if (onSelect) {
            onSelect(selectedVariants);
          }
          onClose();
        }, 300);
      }
    } else if (deviceWidth > 767 && deviceWidth < 1025) {
      if (onSelect) {
        onSelect(selectedVariants);
      }
      onClose();
    }
  };

  const handleAddToBag = async () => {
    if (!isMultiVariant) {
      // Single variant product
      if (onSelect) {
        onSelect({});
      }
      await collectionService.addCart({ product });
      onClose();
      return;
    }

    // Multi-variant product
    if (!selectedVariants.size && !selectedVariants.dimension) {
      setErrorMsg("Select a Size");
      return;
    }
    if (!selectedVariants.color && !selectedVariants.metal) {
      setErrorMsg("Select a Color");
      return;
    }

    setErrorMsg("");
    await collectionService.addCart({
      product,
      size: {
        size: selectedVariants.size,
        dimension: selectedVariants.dimension,
      },
      variant: {
        color: selectedVariants.color,
        metal: selectedVariants.metal,
      },
    });
    onClose();
  };

  const handleWishlist = async () => {
    await collectionService.wishIt(product);
    onClose();
  };

  const handleShare = () => {
    const productUrl = `${window.location.origin}/luxury/shop/${product._id}`;
    navigator.clipboard.writeText(productUrl);
    setShared(true);
    setTimeout(() => setShared(false), 3000);
  };

  const handleShowDetails = () => {
    router.push(`/luxury/shop/${product._id}`);
    onClose();
  };

  const getTitle = () => {
    if (deviceWidth > 767 && deviceWidth < 1025) {
      return "Choose size";
    }
    if (deviceWidth < 767) {
      return "Choose size and variant";
    }
    if (deviceWidth > 1024 && isMultiVariant) {
      return "Choose size and variant";
    }
    return "Size and variant";
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={deviceWidth > 1024 && fromCollection ? "lg" : "full"}
      title={deviceWidth <= 1024 || !fromCollection ? getTitle() : undefined}
    >
      <div className={styles.sizeModal}>
        <div className={styles.modalRow}>
          {/* Product Image (Desktop from collection) */}
          {deviceWidth > 1024 && fromCollection && product.image?.[0] && (
            <div className={styles.imgCol}>
              <div className={styles.imgContainer}>
                <Image
                  src={product.image[0].link}
                  alt={product.title}
                  width={400}
                  height={400}
                  className={styles.productImage}
                  unoptimized
                />
              </div>
            </div>
          )}

          <div className={styles.contentCol}>
            {/* Close button (Desktop from collection) */}
            {deviceWidth > 1024 && fromCollection && (
              <div className={styles.closeBtnCol}>
                <button className={styles.closeBtn} onClick={onClose}>
                  <FiX size={24} />
                </button>
              </div>
            )}

            {/* Product Info (Desktop from collection) */}
            {deviceWidth > 1024 && fromCollection && (
              <div className={styles.productInfo}>
                <h5 className={styles.productTitle}>{product.langForms?.[0]?.title || product.title}</h5>
                <h6 className={styles.price}>QAR {product.sellPrice}</h6>
              </div>
            )}

            {/* Variant Selection */}
            <div className={styles.sizeRow}>
              {/* Sizes */}
              {sizes.length > 0 && (
                <div className={styles.variantGroup}>
                  <h6>Size</h6>
                  <div className={styles.variantButtons}>
                    {sizes.map((size, i) => (
                      <button
                        key={i}
                        className={`${styles.chooseBtn} ${
                          selectedVariants.size === size ? styles.selected : ""
                        }`}
                        onClick={() => handleSelectVariant("size", size, i)}
                      >
                        {size}
                        {selectedVariants.size === size && (
                          <FiCheck className={styles.checkIcon} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dimensions */}
              {dimensions.length > 0 && (
                <div className={styles.variantGroup}>
                  <h6>Dimensions (L x H x W)</h6>
                  <div className={styles.variantButtons}>
                    {dimensions.map((dimension, i) => (
                      <button
                        key={i}
                        className={`${styles.chooseBtn} ${styles.dimensionBtn} ${
                          selectedVariants.dimension === dimension ? styles.selected : ""
                        }`}
                        onClick={() => handleSelectVariant("dimension", dimension, i)}
                      >
                        {dimension}
                        {selectedVariants.dimension === dimension && (
                          <FiCheck className={styles.checkIcon} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors (Mobile/Tablet or Desktop) */}
              {colors.length > 0 && (deviceWidth < 768 || (deviceWidth > 1024 && fromCollection)) && (
                <div className={styles.variantGroup}>
                  <h6>Color</h6>
                  <div className={styles.colorButtons}>
                    {colors.map((colorObj, i) => (
                      <button
                        key={i}
                        className={`${styles.colorBtn} ${
                          selectedVariants.color === colorObj.obj[0]?._id ? styles.selected : ""
                        } ${colorObj.sold ? styles.sold : ""}`}
                        style={{ backgroundColor: colorObj.obj[0]?.value }}
                        onClick={() => handleSelectVariant("color", colorObj.obj[0]?._id, i)}
                        disabled={colorObj.sold}
                      >
                        {selectedVariants.color === colorObj.obj[0]?._id && (
                          <FiCheck className={styles.checkIcon} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Metals (Mobile/Tablet or Desktop) */}
              {metals.length > 0 && (deviceWidth < 768 || (deviceWidth > 1024 && fromCollection)) && (
                <div className={styles.variantGroup}>
                  <h6>Metal</h6>
                  <div className={styles.variantButtons}>
                    {metals.map((metalObj, i) => (
                      <button
                        key={i}
                        className={`${styles.chooseBtn} ${
                          selectedVariants.metal === metalObj.obj ? styles.selected : ""
                        } ${metalObj.sold ? styles.sold : ""}`}
                        onClick={() => handleSelectVariant("metal", metalObj.obj, i)}
                        disabled={metalObj.sold}
                      >
                        {metalObj.obj}
                        {selectedVariants.metal === metalObj.obj && (
                          <FiCheck className={styles.checkIcon} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions (Desktop from collection) */}
              {deviceWidth > 1024 && fromCollection && (
                <div className={styles.actions}>
                  {errorMsg && <div className={styles.errorMsg}>{errorMsg}</div>}
                  <button className={styles.actionBtn} onClick={handleAddToBag}>
                    Add to bag
                  </button>
                  <button className={`${styles.actionBtn} ${styles.wishBtn}`} onClick={handleWishlist}>
                    <FiHeart className={isWished ? styles.filled : ""} />
                    Add to Wishlist
                  </button>
                  <div className={styles.shareRow}>
                    <button className={styles.shareBtn} onClick={handleShare}>
                      <FiShare2 />
                    </button>
                    {shared && <span>Item is copied</span>}
                    <button className={styles.detailsBtn} onClick={handleShowDetails}>
                      KNOW MORE
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

