"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FiGrid, FiList, FiFilter, FiX } from "react-icons/fi";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { useProducts } from "@/lib/hooks/useProducts";
import { Product } from "@/lib/services/productService";
import { ProductQuery } from "@/lib/services/productService";
import { settingsService, type Gender, type Category, type Brand, type Options } from "@/lib/services/settingsService";
import { variantService, type VariantEntity } from "@/lib/services/variantService";
import { collectionService } from "@/lib/services/collectionService";
import { ProductCard } from "@/components/shopping/ProductCard";
import { Loader } from "@/components/common/Loader";
import { EmptyState } from "@/components/common/EmptyState";
import { FilterModal } from "./FilterModal";
import { SizeModal } from "./SizeModal";
import styles from "./styles.module.scss";

interface CollectionProps {
  gender: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  categoryName?: string;
  isTitleQuery?: boolean;
  titleQuery?: string;
  onCategoriesChange?: (categories: Category[]) => void;
  onFilterChange?: (hasFilter: boolean) => void;
}

export function Collection({
  gender,
  category,
  subCategory,
  brand,
  categoryName,
  isTitleQuery = false,
  titleQuery,
  onCategoriesChange,
  onFilterChange,
}: CollectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { width: deviceWidth } = usePlatform();

  const [gridViewActive, setGridViewActive] = useState(true);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeButton, setActiveButton] = useState<string>("");
  const [hasFilter, setHasFilter] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Map<string, { size?: string; dimension?: string }>>(new Map());
  const [selectedColor, setSelectedColor] = useState<Map<string, { color?: string; metal?: string }>>(new Map());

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

  // Fetch subcategories
  const { data: subcategories = [] } = useQuery<Category[]>({
    queryKey: ["categories-lvl1"],
    queryFn: () => settingsService.getCategoriesLvl1(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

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

  // Get gender ID
  const genderId = useMemo(() => {
    return genderList.find((g) => g.name.toLowerCase() === gender.toLowerCase())?.id || "";
  }, [genderList, gender]);

  // Build product query
  const productQuery: ProductQuery = useMemo(() => {
    const query: ProductQuery = {
      page: currentPage + 1,
      limit: 20,
    };

    if (isTitleQuery && titleQuery) {
      query.titleQuery = titleQuery;
      if (genderId) query.genderId = genderId;
    } else {
      if (genderId) query.genderId = genderId;
      if (category && category !== "all") query.category = category;
      if (subCategory) query.subCategory = subCategory;
      if (brand) query.brandId = brand;
      if (categoryName) query.categoryName = categoryName;
    }

    // Add filter params from URL
    const filterParam = searchParams.get("filter");
    if (filterParam === "true") {
      const brandParam = searchParams.get("brands");
      const colorParam = searchParams.get("colors");
      const sizeParam = searchParams.get("sizes");
      const sortParam = searchParams.get("sort");

      if (brandParam) query.brandId = brandParam;
      if (colorParam) query.color = colorParam;
      if (sizeParam) query.size = sizeParam;
      if (sortParam) query.sort = sortParam;
    }

    return query;
  }, [currentPage, genderId, category, subCategory, brand, categoryName, isTitleQuery, titleQuery, searchParams]);

  // Fetch products
  const {
    data: productsData,
    isLoading,
    isFetching,
    error,
  } = useProducts(productQuery, {
    enabled: !!genderId || isTitleQuery,
  });

  // Update products and categories when data changes
  useEffect(() => {
    if (productsData) {
      setProducts(productsData.products || []);
      setTotalProducts(productsData.total || 0);

      // Update categories based on products
      if (!isTitleQuery && mainCategories.length > 0 && genderId) {
        const genderCategories = mainCategories.filter((c) => c.genderId === genderId);
        const allCategory: Category = { _id: "all", name: { en: "View All" }, genderId, image: "" };
        const categoryList = [allCategory, ...genderCategories];
        setCategories(categoryList);
        setActiveButton(category || "all");

        if (onCategoriesChange) {
          onCategoriesChange(categoryList);
        }
      }
    }
  }, [productsData, mainCategories, genderId, category, isTitleQuery, onCategoriesChange]);

  // Update filter state
  useEffect(() => {
    const hasActiveFilters = searchParams.get("filter") === "true";
    setHasFilter(hasActiveFilters);
    if (onFilterChange) {
      onFilterChange(hasActiveFilters);
    }
  }, [searchParams, onFilterChange]);

  const handleGridView = () => {
    setGridViewActive(true);
  };

  const handleListView = () => {
    setGridViewActive(false);
  };

  const handleOpenFilter = () => {
    setFilterModalOpen(true);
  };

  const handleCloseFilter = () => {
    setFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    router.push(currentPath);
    setHasFilter(false);
    if (onFilterChange) {
      onFilterChange(false);
    }
  };

  const handleApplyFilter = (filterData: any) => {
    // Filter modal will handle URL updates
    setFilterModalOpen(false);
  };

  const handleOpenSizeModal = (product: Product) => {
    setSelectedProduct(product);
    setSizeModalOpen(true);
  };

  const handleCloseSizeModal = () => {
    setSizeModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSizeSelect = (product: Product, sizeData: { size?: string; dimension?: string; color?: string; metal?: string }) => {
    if (sizeData.size || sizeData.dimension) {
      setSelectedSize((prev) => {
        const newMap = new Map(prev);
        newMap.set(product._id, { size: sizeData.size, dimension: sizeData.dimension });
        return newMap;
      });
    }
    if (sizeData.color || sizeData.metal) {
      setSelectedColor((prev) => {
        const newMap = new Map(prev);
        newMap.set(product._id, { color: sizeData.color, metal: sizeData.metal });
        return newMap;
      });
    }
    setSizeModalOpen(false);
    setSelectedProduct(null);
  };

  const handleAddToCart = async (product: Product) => {
    const size = selectedSize.get(product._id);
    const color = selectedColor.get(product._id);
    
    await collectionService.addCart({
      product,
      size,
      variant: color,
    });
  };

  const handleApplyCategoryFilter = (categoryItem: Category) => {
    if (categoryItem._id === "all") {
      router.push(`/luxury/shopping/collection/${gender}`);
    } else {
      router.push(`/luxury/shopping/collection/${gender}/${categoryItem._id}`);
    }
  };

  const handleLoadMore = () => {
    if (!isFetching && products.length < totalProducts) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  // Process products with variant entities and brand entities
  const processedProducts = useMemo(() => {
    return products.map((product) => {
      const variantEntity = variantService.getVariants(product, options);
      const brandEntity = collectionService.getProductBrand(product.brand || "", brands);
      const isSold = collectionService.isProductSold(product);

      return {
        ...product,
        variantEntity,
        brandEntity,
        brandName: brandEntity?.name?.en || "",
        isSold,
      };
    });
  }, [products, options, brands]);

  // Mark last unsold item
  const markedProducts = useMemo(() => {
    const result = [...processedProducts];
    const firstSoldIdx = result.findIndex((p) => p.isSold);
    if (firstSoldIdx > 0 && currentPage > 0) {
      const lastSeenProduct = result[firstSoldIdx - 1];
      result[firstSoldIdx - 1] = { ...lastSeenProduct, lastSeen: true } as any;
    }
    return result;
  }, [processedProducts, currentPage]);

  if (isLoading && products.length === 0) {
    return <Loader />;
  }

  if (error) {
    return (
      <EmptyState
        image="/assets/img/empty.png"
        title="Error loading products"
        message="Please try again later"
      />
    );
  }

  return (
    <div className={styles.collection}>
      {/* Filter Header */}
      <div className={styles.filterHeader}>
        <div className={styles.filterCol}>
          <button className={styles.filterBtn} onClick={handleOpenFilter}>
            <FiFilter />
            Filter
          </button>
          {(hasFilter || categories.length === 0) && (
            <button className={styles.resetBtn} onClick={handleClearFilters}>
              Reset Filter
              <FiX />
            </button>
          )}
        </div>
        <div className={styles.viewCol}>
          <button
            className={`${styles.gridViewBtn} ${gridViewActive ? styles.active : styles.inactive}`}
            onClick={handleGridView}
            aria-label="Grid view"
          >
            <FiGrid />
          </button>
          <button
            className={`${styles.listViewBtn} ${!gridViewActive ? styles.active : styles.inactive}`}
            onClick={handleListView}
            aria-label="List view"
          >
            <FiList />
          </button>
        </div>
      </div>

      {/* Category Filter Buttons */}
      {categories.length > 0 && !isTitleQuery && (
        <div className={styles.categoryFilter}>
          {categories.map((categoryItem) => (
            <button
              key={categoryItem._id}
              className={`${styles.categoryBtn} ${
                activeButton === categoryItem._id || (categoryItem._id === "all" && activeButton === "all")
                  ? styles.active
                  : styles.inactive
              }`}
              onClick={() => handleApplyCategoryFilter(categoryItem)}
            >
              {categoryItem.name?.en || ""}
            </button>
          ))}
        </div>
      )}

      {/* Products Grid/List */}
      <div className={styles.productsGrid}>
        {gridViewActive ? (
          <div className={styles.gridView}>
            {markedProducts.map((product: any) => (
              <div
                key={product._id}
                className={`${styles.productCol} ${product.lastSeen ? styles.lastSeen : ""}`}
              >
                <ProductCard
                  product={product}
                  variantEntity={product.variantEntity}
                  brandName={product.brandName}
                  isSold={product.isSold}
                  isGrid={true}
                  selectedSize={selectedSize.get(product._id)}
                  selectedColor={selectedColor.get(product._id)}
                  onSizeSelect={() => handleOpenSizeModal(product)}
                  onAddToCart={() => handleAddToCart(product)}
                  onWishlistToggle={() => collectionService.wishIt(product)}
                  lastSeen={product.lastSeen}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.listView}>
            {markedProducts.map((product: any) => (
              <div
                key={product._id}
                className={`${styles.productCol} ${product.lastSeen ? styles.lastSeen : ""}`}
              >
                <ProductCard
                  product={product}
                  variantEntity={product.variantEntity}
                  brandName={product.brandName}
                  isSold={product.isSold}
                  isGrid={false}
                  selectedSize={selectedSize.get(product._id)}
                  selectedColor={selectedColor.get(product._id)}
                  onSizeSelect={() => handleOpenSizeModal(product)}
                  onAddToCart={() => handleAddToCart(product)}
                  onWishlistToggle={() => collectionService.wishIt(product)}
                  lastSeen={product.lastSeen}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.productCount}>
          Showing {products.length} of {totalProducts} Products
        </div>
        {products.length < totalProducts && (
          <button className={styles.loadMoreBtn} onClick={handleLoadMore} disabled={isFetching}>
            {isFetching ? "Loading..." : "Load More"}
          </button>
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={filterModalOpen}
        onClose={handleCloseFilter}
        onApply={handleApplyFilter}
        gender={gender}
        category={category}
        subCategory={subCategory}
        brand={brand}
        categoryName={categoryName}
        isTitleQuery={isTitleQuery}
        titleQuery={titleQuery}
        products={products}
        categories={categories}
        mainCategories={mainCategories}
        subcategories={subcategories}
        brands={brands}
        options={options}
      />

      {/* Size Modal */}
      {selectedProduct && (
        <SizeModal
          isOpen={sizeModalOpen}
          onClose={handleCloseSizeModal}
          product={selectedProduct}
          options={options}
          deviceWidth={deviceWidth}
          fromCollection={true}
          onSelect={(sizeData) => handleSizeSelect(selectedProduct, sizeData)}
        />
      )}
    </div>
  );
}

