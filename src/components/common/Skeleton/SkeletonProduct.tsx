/**
 * Skeleton Product Component
 * Loading placeholder for product grid/list
 */
"use client";

import { Skeleton } from "./Skeleton";
import styles from "./styles.module.scss";

interface SkeletonProductProps {
  count?: number;
  gridView?: boolean;
  listView?: boolean;
  className?: string;
}

export function SkeletonProduct({
  count = 6,
  gridView = true,
  listView = false,
  className = "",
}: SkeletonProductProps) {
  const products = Array.from({ length: count }, (_, i) => i);

  if (listView) {
    return (
      <div className={`${styles.skeletonProductList} ${className}`}>
        {products.map((_, index) => (
          <div key={index} className={styles.skeletonProductCard}>
            <Skeleton variant="rectangular" width="100%" height={200} />
            <div className={styles.skeletonProductContent}>
              <Skeleton width="50%" height={20} />
              <Skeleton width="50%" height={18} />
              <Skeleton width="50%" height={18} />
              <div className={styles.skeletonProductButtons}>
                <Skeleton width="40%" height={36} />
                <Skeleton width="40%" height={36} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`${styles.skeletonProductGrid} ${className}`}>
      {products.map((_, index) => (
        <div key={index} className={styles.skeletonProductCard}>
          <Skeleton variant="rectangular" width="100%" height={250} />
          <div className={styles.skeletonProductContent}>
            <Skeleton width="50%" height={20} />
            <Skeleton width="50%" height={18} />
            <Skeleton width="50%" height={18} />
          </div>
        </div>
      ))}
    </div>
  );
}

