"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FiX, FiCheck } from "react-icons/fi";
import { Modal } from "@/components/common/Modal";
import { Product } from "@/lib/services/productService";
import { Category, Brand, Options } from "@/lib/services/settingsService";
import { variantService } from "@/lib/services/variantService";
import { collectionService } from "@/lib/services/collectionService";
import styles from "./FilterModal.module.scss";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filterData: any) => void;
  gender: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  categoryName?: string;
  isTitleQuery?: boolean;
  titleQuery?: string;
  products: Product[];
  categories: Category[];
  mainCategories: Category[];
  subcategories: Category[];
  brands: Brand[];
  options: Options[];
}

const SORT_PARAMS = [
  { label: "Price Low to High", param: "priceAsc" },
  { label: "Price High to Low", param: "priceDesc" },
  { label: "New Items First", param: "newItem" },
  { label: "Never Used Items First", param: "neverUsed" },
  { label: "Pre-Owned Items First", param: "preOwned" },
];

export function FilterModal({
  isOpen,
  onClose,
  onApply,
  gender,
  category,
  subCategory,
  brand,
  categoryName,
  isTitleQuery = false,
  titleQuery,
  products,
  categories,
  mainCategories,
  subcategories,
  brands,
  options,
}: FilterModalProps) {
  const router = useRouter();
  const [checkedCategory, setCheckedCategory] = useState<string[]>([]);
  const [checkedBrand, setCheckedBrand] = useState<string[]>([]);
  const [checkedColor, setCheckedColor] = useState<string[]>([]);
  const [checkedSize, setCheckedSize] = useState<string[]>([]);
  const [sort, setSort] = useState<string[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const [filteredColors, setFilteredColors] = useState<any[]>([]);
  const [filteredSizes, setFilteredSizes] = useState<any[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);

  // Initialize filters from URL or products
  useEffect(() => {
    if (isOpen && products.length > 0) {
      // Extract available filters from products
      extractFiltersFromProducts();
    }
  }, [isOpen, products]);

  // Extract filters from products
  const extractFiltersFromProducts = () => {
    // Extract brands
    const productBrands = products.map((p) => p.brand).filter(Boolean);
    const uniqueBrands = brands.filter((b) => productBrands.includes(b._id || b.id));
    setFilteredBrands(uniqueBrands);

    // Extract sizes
    const allSizes: any[] = [];
    products.forEach((product) => {
      if (product.variants) {
        const sizeVariant = product.variants.find((v: any) => v.name === "size");
        if (sizeVariant?.value) {
          sizeVariant.value.forEach((size: string) => {
            if (!allSizes.find((s) => s.value?.[0] === size)) {
              allSizes.push({ _id: size, value: [size] });
            }
          });
        }
      }
    });
    setFilteredSizes(allSizes);

    // Extract colors
    const allColors: any[] = [];
    products.forEach((product) => {
      if (product.variants) {
        const colorVariant = product.variants.find((v: any) => v.name === "color");
        if (colorVariant?.value && options[0]?.colors) {
          colorVariant.value.forEach((colorId: string) => {
            const color = options[0].colors.find((c: any) => c._id === colorId);
            if (color && !allColors.find((c) => c._id === colorId)) {
              allColors.push(color);
            }
          });
        }
      }
    });
    setFilteredColors(allColors);

    // Extract categories
    const productCategories = products.map((p) => p.categories || []).flat();
    const uniqueCategories = categories.filter((c) =>
      productCategories.some((pc) => pc === c._id || pc === c.id)
    );
    setFilteredCategories(uniqueCategories.filter((c) => c._id !== "all"));
  };

  const handleFilterElement = (elementId: string, filterType: string) => {
    switch (filterType) {
      case "category":
        setCheckedCategory((prev) => {
          if (prev.includes(elementId)) {
            return prev.filter((id) => id !== elementId);
          }
          return [...prev, elementId];
        });
        break;
      case "brand":
        setCheckedBrand((prev) => {
          if (prev.includes(elementId)) {
            return prev.filter((id) => id !== elementId);
          }
          return [...prev, elementId];
        });
        break;
      case "color":
        setCheckedColor((prev) => {
          if (prev.includes(elementId)) {
            return prev.filter((id) => id !== elementId);
          }
          return [...prev, elementId];
        });
        break;
      case "size":
        setCheckedSize((prev) => {
          if (prev.includes(elementId)) {
            return prev.filter((id) => id !== elementId);
          }
          return [...prev, elementId];
        });
        break;
    }
  };

  const handleSort = (sortParam: string) => {
    setSort((prev) => {
      if (prev.includes(sortParam)) {
        return [];
      }
      return [sortParam];
    });
  };

  const handleResetFilters = () => {
    setCheckedCategory([]);
    setCheckedBrand([]);
    setCheckedColor([]);
    setCheckedSize([]);
    setSort([]);
  };

  const handleShowFilteredItems = () => {
    const queryParams = new URLSearchParams();
    queryParams.set("filter", "true");

    if (checkedCategory.length > 0) {
      queryParams.set("categories", checkedCategory.join("|"));
    }
    if (checkedBrand.length > 0) {
      queryParams.set("brands", checkedBrand.join("|"));
    }
    if (checkedColor.length > 0) {
      queryParams.set("colors", checkedColor.join("|"));
    }
    if (checkedSize.length > 0) {
      queryParams.set("sizes", checkedSize.join("|"));
    }
    if (sort.length > 0) {
      queryParams.set("sort", sort[0]);
    }

    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    router.push(`${currentPath}?${queryParams.toString()}`);
    onClose();
  };

  const elementChecked = (elementId: string, filterArray: string[]): boolean => {
    return filterArray.includes(elementId);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title="Filter">
      <div className={styles.filterModal}>
        <div className={styles.filterGrid}>
          {/* Sort */}
          <div className={styles.filterColumn}>
            <label className={styles.filterLabel}>SORT BY</label>
            {SORT_PARAMS.map((sp) => (
              <button
                key={sp.param}
                className={`${styles.filterButton} ${
                  elementChecked(sp.param, sort) ? styles.active : ""
                }`}
                onClick={() => handleSort(sp.param)}
              >
                <span>{sp.label}</span>
                {elementChecked(sp.param, sort) && <FiCheck className={styles.checkIcon} />}
              </button>
            ))}
          </div>

          {/* Category */}
          {filteredCategories.length > 0 && (
            <div className={styles.filterColumn}>
              <label className={styles.filterLabel}>CATEGORY</label>
              {filteredCategories.map((cate) => (
                <button
                  key={cate._id || cate.id}
                  className={`${styles.filterButton} ${
                    elementChecked(cate._id || cate.id || "", checkedCategory) ? styles.active : ""
                  }`}
                  onClick={() => handleFilterElement(cate._id || cate.id || "", "category")}
                >
                  <span>{cate.name?.en || ""}</span>
                  {elementChecked(cate._id || cate.id || "", checkedCategory) && (
                    <FiCheck className={styles.checkIcon} />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Brands */}
          {filteredBrands.length > 0 && (
            <div className={styles.filterColumn}>
              <label className={styles.filterLabel}>BRANDS</label>
              {filteredBrands.map((brandItem) => (
                <button
                  key={brandItem._id || brandItem.id}
                  className={`${styles.filterButton} ${
                    elementChecked(brandItem._id || brandItem.id || "", checkedBrand)
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => handleFilterElement(brandItem._id || brandItem.id || "", "brand")}
                >
                  <span>{brandItem.name?.en || ""}</span>
                  {elementChecked(brandItem._id || brandItem.id || "", checkedBrand) && (
                    <FiCheck className={styles.checkIcon} />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Colors */}
          {filteredColors.length > 0 && (
            <div className={styles.filterColumn}>
              <label className={styles.filterLabel}>COLOR</label>
              {filteredColors.map((color) => (
                <button
                  key={color._id}
                  className={`${styles.filterButton} ${styles.colorButton} ${
                    elementChecked(color._id, checkedColor) ? styles.active : ""
                  }`}
                  onClick={() => handleFilterElement(color._id, "color")}
                  style={{ backgroundColor: color.value }}
                >
                  <span className={styles.colorName}>{color.en || color.name?.en || ""}</span>
                  {elementChecked(color._id, checkedColor) && (
                    <FiCheck className={styles.checkIcon} />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Sizes */}
          {filteredSizes.length > 0 && (
            <div className={styles.filterColumn}>
              <label className={styles.filterLabel}>SIZE</label>
              {filteredSizes.map((size) => (
                <button
                  key={size._id || size.value?.[0]}
                  className={`${styles.filterButton} ${
                    elementChecked(size._id || size.value?.[0] || "", checkedSize) ? styles.active : ""
                  }`}
                  onClick={() => handleFilterElement(size._id || size.value?.[0] || "", "size")}
                >
                  <span>{size.value?.[0] || ""}</span>
                  {elementChecked(size._id || size.value?.[0] || "", checkedSize) && (
                    <FiCheck className={styles.checkIcon} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.filterFooter}>
          <div className={styles.footerTitle}>
            <h6>You can select multiple filters</h6>
          </div>
          <div className={styles.footerButtons}>
            <button className={styles.resetButton} onClick={handleResetFilters}>
              Reset Filters
            </button>
            <button className={styles.showButton} onClick={handleShowFilteredItems}>
              Show {totalProducts || products.length} Items
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

