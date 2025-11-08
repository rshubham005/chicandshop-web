"use client";

import { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Zoom } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { FiX } from "react-icons/fi";
import { Modal } from "@/components/common/Modal";
import Image from "next/image";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/zoom";
import styles from "./ImageModal.module.scss";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: Array<{ link: string; alt?: string }>;
  initialIndex?: number;
}

export function ImageModal({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
}: ImageModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const swiperRef = useRef<SwiperType | null>(null);

  useEffect(() => {
    if (isOpen && swiperRef.current) {
      swiperRef.current.slideTo(initialIndex);
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  const handleSlideChange = (swiper: SwiperType) => {
    setCurrentIndex(swiper.activeIndex);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      className="modal-fullscreen"
      showBackdrop={true}
      closeOnBackdropClick={true}
    >
      <div className={styles.imageModal}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Close">
          <FiX size={32} />
        </button>
        <div className={styles.imageContainer}>
          <Swiper
            ref={swiperRef}
            modules={[Navigation, Zoom]}
            spaceBetween={0}
            slidesPerView={1}
            zoom={{
              maxRatio: 5,
              toggle: false,
            }}
            initialSlide={initialIndex}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={handleSlideChange}
            className={styles.imageSwiper}
          >
            {images.map((img, i) => (
              <SwiperSlide key={i} className={styles.imageSlide}>
                <div className="swiper-zoom-container">
                  <Image
                    src={img.link}
                    alt={img.alt || `Product image ${i + 1}`}
                    width={1200}
                    height={1200}
                    className={styles.modalImage}
                    unoptimized
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className={styles.imageCounter}>
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </Modal>
  );
}

