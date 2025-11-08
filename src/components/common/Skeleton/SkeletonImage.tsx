/**
 * Skeleton Image Component
 * Loading placeholder for images
 */
"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./styles.module.scss";

interface SkeletonImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  onLoad?: () => void;
}

export function SkeletonImage({
  src,
  alt,
  width,
  height,
  className = "",
  onLoad,
}: SkeletonImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const handleLoad = () => {
    setLoaded(true);
    if (onLoad) {
      onLoad();
    }
  };

  const handleError = () => {
    setError(true);
  };

  return (
    <div className={`${styles.skeletonImage} ${loaded ? styles.imgLoaded : ""} ${className}`}>
      {!loaded && !error && (
        <div className={styles.spinner}>
          <div className={styles.spinnerCircle}></div>
        </div>
      )}
      {!error && (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={styles.innerImg}
          onLoad={handleLoad}
          onError={handleError}
          style={{ opacity: loaded ? 1 : 0 }}
        />
      )}
      {error && (
        <div className={styles.errorPlaceholder}>
          <span>Image not available</span>
        </div>
      )}
    </div>
  );
}

