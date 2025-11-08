/**
 * Loader Component
 * Loading spinner with logo animation
 * Replaces Angular CustomLoaderComponent
 */
"use client";

import styles from "./styles.module.scss";

interface LoaderProps {
  fullScreen?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Loader({ fullScreen = true, size = "md" }: LoaderProps) {
  const sizeClasses = {
    sm: styles.loaderSm,
    md: styles.loaderMd,
    lg: styles.loaderLg,
  };

  const content = (
    <div className={styles.loaderWrapper}>
      <div className={`${styles.loader} ${sizeClasses[size]}`}>
        <img
          src="/assets/img/home/logo.png"
          alt="Loading"
          width={166}
          height={180}
          className={styles.logo}
        />
      </div>
    </div>
  );

  if (fullScreen) {
    return <div className={styles.fullScreen}>{content}</div>;
  }

  return content;
}

