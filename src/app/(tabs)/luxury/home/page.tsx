/**
 * Welcome/Home Page
 * Main landing page for the luxury section
 * Replaces Angular WelcomePage
 */
"use client";

import { NewsBanner } from "@/components/home/NewsBanner";
import { HeroBanner } from "@/components/home/HeroBanner";
import { GenderSections } from "@/components/home/GenderSections";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { NewArrivals } from "@/components/home/NewArrivals";
import { SellWithUsButton } from "@/components/home/SellWithUsButton";
import { Loader } from "@/components/common/Loader";
import { useUIStore } from "@/store/uiStore";
import styles from "./styles.module.scss";

export default function HomePage() {
  const { isLoading: uiLoading } = useUIStore();

  if (uiLoading) {
    return <Loader fullScreen={true} />;
  }

  return (
    <div className={styles.welcomePage}>
      {/* News Banner */}
      <NewsBanner />

      {/* Hero Banner Section */}
      <HeroBanner />

      {/* Main Content Sections */}
      <div className={styles.sectionGrid}>
        {/* Gender Sections (Women, Men, Kids) */}
        <GenderSections />

        {/* Shop By Category */}
        <ShopByCategory />

        {/* New Arrivals */}
        <NewArrivals />
      </div>

      {/* Sell With Us Button */}
      <SellWithUsButton />
    </div>
  );
}
