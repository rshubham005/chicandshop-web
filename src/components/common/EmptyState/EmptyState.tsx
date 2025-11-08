/**
 * Empty State Component
 * Displays empty state with image and message
 * Replaces Angular CustomEmptyComponent
 */
"use client";

import Image from "next/image";
import styles from "./styles.module.scss";

interface EmptyStateProps {
  image?: string;
  title?: string;
  message?: string;
  className?: string;
}

export function EmptyState({
  image,
  title,
  message,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`${styles.emptyState} ${className}`}>
      {/* Animated SVG Background */}
      <svg
        viewBox="656 573 264 182"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
        className={styles.emptySvg}
      >
        <g
          id="shopping-bag"
          stroke="none"
          strokeWidth="1"
          fill="none"
          fillRule="evenodd"
          transform="translate(721.000000, 630.000000)"
        ></g>
        <g
          id="glow"
          stroke="none"
          strokeWidth="1"
          fill="none"
          fillRule="evenodd"
          transform="translate(768.000000, 615.000000)"
        ></g>
        <circle
          id="oval"
          stroke="none"
          fill="#A5D6D3"
          fillRule="evenodd"
          cx="699.5"
          cy="579.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#CFC94E"
          fillRule="evenodd"
          cx="712.5"
          cy="617.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#8CC8C8"
          fillRule="evenodd"
          cx="692.5"
          cy="738.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#3EC08D"
          fillRule="evenodd"
          cx="884.5"
          cy="657.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#66739F"
          fillRule="evenodd"
          cx="918.5"
          cy="681.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#C48C47"
          fillRule="evenodd"
          cx="903.5"
          cy="723.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="none"
          fill="#A24C65"
          fillRule="evenodd"
          cx="760.5"
          cy="587.5"
          r="1.5"
        ></circle>
        <circle
          id="oval"
          stroke="#66739F"
          strokeWidth="2"
          fill="none"
          cx="745"
          cy="603"
          r="3"
        ></circle>
        <circle
          id="oval"
          stroke="#EFB549"
          strokeWidth="2"
          fill="none"
          cx="716"
          cy="597"
          r="3"
        ></circle>
        <circle
          id="oval"
          stroke="#FFE100"
          strokeWidth="2"
          fill="none"
          cx="681"
          cy="751"
          r="3"
        ></circle>
        <circle
          id="oval"
          stroke="#3CBC83"
          strokeWidth="2"
          fill="none"
          cx="896"
          cy="680"
          r="3"
        ></circle>
      </svg>

      {image && (
        <Image
          src={image}
          alt="Empty state"
          width={80}
          height={80}
          className={styles.emptyImg}
        />
      )}

      {title && <p className={styles.emptyText}>{title}</p>}
      {message && !title && <p className={styles.emptyMessage}>{message}</p>}
    </div>
  );
}

