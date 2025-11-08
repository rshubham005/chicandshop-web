/**
 * Skeleton Detail Component
 * Loading placeholder for detail pages
 */
"use client";

import { Skeleton } from "./Skeleton";
import styles from "./styles.module.scss";

interface SkeletonDetailProps {
  className?: string;
}

export function SkeletonDetail({ className = "" }: SkeletonDetailProps) {
  const imageList = Array.from({ length: 4 }, (_, i) => i);
  const textList = Array.from({ length: 15 }, (_, i) => i);

  return (
    <div className={`${styles.skeletonDetail} ${className}`}>
      {/* Images */}
      <div className={styles.skeletonDetailImages}>
        <Skeleton variant="rectangular" width="100%" height={400} />
        <div className={styles.skeletonDetailThumbnails}>
          {imageList.map((_, index) => (
            <Skeleton key={index} variant="rectangular" width={80} height={80} />
          ))}
        </div>
      </div>

      {/* Details */}
      <div className={styles.skeletonDetailContent}>
        <div className={styles.skeletonDetailHeader}>
          <Skeleton width="60%" height={28} />
          <Skeleton width="30%" height={24} />
        </div>

        {/* Size Buttons */}
        <div className={styles.skeletonDetailSizes}>
          {Array.from({ length: 6 }, (_, i) => i).map((_, index) => (
            <Skeleton key={index} width={60} height={40} />
          ))}
        </div>

        {/* Detail Section */}
        <div className={styles.skeletonDetailSection}>
          <div className={styles.skeletonDetailLine}></div>
          <span className={styles.skeletonDetailLabel}>DETAIL</span>
          <div className={styles.skeletonDetailLine}></div>
        </div>

        {/* Description */}
        <div className={styles.skeletonDetailDescription}>
          {textList.map((_, index) => (
            <Skeleton
              key={index}
              width={index === textList.length - 1 ? "65%" : "97%"}
              height={16}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

