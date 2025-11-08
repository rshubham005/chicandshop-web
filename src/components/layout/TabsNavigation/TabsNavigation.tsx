/**
 * Tabs Navigation Component
 * Bottom tab bar with 5 tabs and FAB button
 * Replaces Angular TabsPage
 */
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiHome,
  FiUser,
  FiHeart,
  FiMenu,
  FiShoppingBag,
} from "react-icons/fi";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAuthStore } from "@/store/authStore";
import { tabService } from "@/lib/services/tabService";
import { navService, Menu } from "@/lib/services/navService";
import { usePlatform } from "@/lib/hooks/usePlatform";
import styles from "./styles.module.scss";

export function TabsNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const [selectTab, setSelectTab] = useState<string>("home");
  const [menuItems, setMenuItems] = useState<Menu[]>([]);
  const { isMobile, isMobileWeb, isTabletWeb, isDesktop, width: deviceWidth } =
    usePlatform();

  const { items: cartItems, getTotalItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const totalItemsInBag = getTotalItems();
  const wishCount = wishlistItems.length;

  const [iosLink] = useState<string>(
    "https://apps.apple.com/app/chic-shop-qatar/id123456789"
  );
  const [androidLink] = useState<string>(
    "https://play.google.com/store/apps/details?id=com.chicandshop.qatar"
  );

  useEffect(() => {
    const unsubscribe = navService.subscribe((items) => {
      setMenuItems(items);
    });
    return unsubscribe;
  }, []);

  // Determine active tab from pathname
  useEffect(() => {
    if (pathname?.includes("/home")) {
      setSelectTab("home");
    } else if (pathname?.includes("/my") || pathname?.includes("/profile")) {
      setSelectTab("profile");
    } else if (pathname?.includes("/bags") || pathname?.includes("/cart")) {
      setSelectTab("bags");
    } else if (
      pathname?.includes("/favorite") ||
      pathname?.includes("/wishlist")
    ) {
      setSelectTab("wishlist");
    } else if (pathname?.includes("/shop") || pathname?.includes("/shopping")) {
      setSelectTab("menu");
    }
  }, [pathname]);


  const openHome = () => {
    setSelectTab("home");
    router.push("/luxury/home");
  };

  const openMenu = () => {
    setSelectTab("menu");
    tabService.openMenu(menuItems);
  };

  const openAccount = () => {
    setSelectTab("profile");
    tabService.openAccount();
    if (isAuthenticated) {
      router.push("/luxury/my");
    } else {
      router.push("/login");
    }
  };

  const openBags = () => {
    setSelectTab("bags");
    router.push("/luxury/bags");
  };

  const openWishList = async () => {
    setSelectTab("wishlist");
    await tabService.showWishList();
    router.push("/luxury/shop/favorite-list");
  };

  // Don't show tabs on desktop
  if (isDesktop) {
    return null;
  }

  // Mobile/Tablet tabs
  return (
    <div className={styles.tabs}>
      {/* FAB Button */}
      {totalItemsInBag > 0 ? (
        <button className={styles.fab} onClick={openBags} aria-label="Cart">
          <FiShoppingBag size={24} />
          <span
            className={`${styles.fabBadge} ${
              totalItemsInBag < 10 ? styles.badgeOne : styles.badgeTwo
            }`}
          >
            {totalItemsInBag}
          </span>
        </button>
      ) : (
        <Link href="/luxury/shop/resell" className={styles.fab} aria-label="Sell with us">
          <img
            src="/assets/img/home/Resell_Menu.jpg"
            alt="Resell"
            width={56}
            height={56}
            className={styles.resellFabBtn}
          />
        </Link>
      )}

      {/* Tab Bar */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tabButton} ${
            selectTab === "home" ? styles.active : ""
          }`}
          onClick={openHome}
          aria-label="Home"
        >
          <FiHome size={24} className={selectTab === "home" ? styles.activeIcon : ""} />
        </button>

        <button
          className={`${styles.tabButton} ${styles.profile} ${
            selectTab === "profile" ? styles.active : ""
          }`}
          onClick={openAccount}
          aria-label="Profile"
        >
          <FiUser size={24} className={selectTab === "profile" ? styles.activeIcon : ""} />
        </button>

        {/* FAB Placeholder */}
        <div className={styles.fabPlaceholder}>
          <svg viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M100 0v50H0V0c.543 27.153 22.72 49 50 49S99.457 27.153 99.99 0h.01z"
              fill="red"
              fillRule="evenodd"
            />
          </svg>
        </div>

        <button
          className={`${styles.tabButton} ${styles.wishlist} ${
            selectTab === "wishlist" ? styles.active : ""
          }`}
          onClick={openWishList}
          aria-label="Wishlist"
        >
          <FiHeart size={24} className={selectTab === "wishlist" ? styles.activeIcon : ""} />
          {wishCount > 0 && (
            <span
              className={`${styles.tabBadge} ${
                wishCount < 10 ? styles.badgeOne : styles.badgeTwo
              }`}
            >
              {wishCount}
            </span>
          )}
        </button>

        <button
          className={`${styles.tabButton} ${
            selectTab === "menu" ? styles.active : ""
          }`}
          onClick={openMenu}
          aria-label="Menu"
        >
          <FiMenu size={24} className={selectTab === "menu" ? styles.activeIcon : ""} />
        </button>
      </div>

      {/* Safe Space */}
      <div className={styles.safeSpace}>
        <span className={styles.safeText}>
          {totalItemsInBag > 0 ? "Cart items" : "Sell with us"}
        </span>
      </div>
    </div>
  );
}

