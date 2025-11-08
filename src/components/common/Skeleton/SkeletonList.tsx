/**
 * Skeleton List Component
 * Loading placeholder for lists
 */
"use client";

import { Skeleton } from "./Skeleton";
import styles from "./styles.module.scss";

interface SkeletonListProps {
  rows?: number;
  className?: string;
}

export function SkeletonList({ rows = 3, className = "" }: SkeletonListProps) {
  const list = Array.from({ length: rows }, (_, i) => i);

  return (
    <div className={`${styles.skeletonList} ${className}`}>
      {list.map((_, index) => (
        <div key={index} className={styles.skeletonListItem}>
          <Skeleton variant="circular" width={60} height={60} />
          <div className={styles.skeletonListContent}>
            <Skeleton width="60%" height={20} />
            <Skeleton width="90%" height={16} />
            <Skeleton width="70%" height={16} />
          </div>
        </div>
      ))}
    </div>
  );
}

