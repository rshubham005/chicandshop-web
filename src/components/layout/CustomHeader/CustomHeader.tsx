/**
 * Custom Header Component
 * Responsive header with mobile, tablet, and desktop variants
 * Replaces Angular CustomHeaderComponent
 */
"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FiSearch, FiUser, FiHeart, FiShoppingBag, FiMenu } from "react-icons/fi";
import { FiBell } from "react-icons/fi";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAuthStore } from "@/store/authStore";
import { navService, Menu } from "@/lib/services/navService";
import { tabService } from "@/lib/services/tabService";
import { settingsService, type Gender, type Category } from "@/lib/services/settingsService";
import { SearchModal } from "@/components/modals/SearchModal";
import { MobileMenuModal } from "@/components/modals/MobileMenuModal";
import { TabletMenuModal } from "@/components/modals/TabletMenuModal";
import styles from "./styles.module.scss";

export function CustomHeader() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [menuItems, setMenuItems] = useState<Menu[]>([]);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [removeBorder, setRemoveBorder] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const {
    isMobile,
    isMobileWeb,
    isTablet,
    isTabletWeb,
    isDesktop,
    width: deviceWidth,
  } = usePlatform();

  const { getTotalItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const totalItemsInBag = getTotalItems();
  const wishCounts = wishlistItems.length;

  // Fetch genders
  const { data: genderList = [] } = useQuery<Gender[]>({
    queryKey: ["genders"],
    queryFn: () => settingsService.getGenders(),
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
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

  // Populate menu items when data is loaded
  useEffect(() => {
    if (genderList.length > 0 && mainCategories.length > 0 && subcategories.length > 0) {
      navService.setMenuCategories(mainCategories, genderList, subcategories);
    }
  }, [genderList, mainCategories, subcategories]);

  useEffect(() => {
    // Subscribe to menu items
    const unsubscribe = navService.subscribe((items) => {
      setMenuItems(items);
      setIsLoading(false);
    });

    // Set header height CSS variable
    if (headerRef.current) {
      const headerHeight = headerRef.current.offsetHeight + "px";
      document.documentElement.style.setProperty("--header-height", headerHeight);
    }

    return () => {
      unsubscribe();
    };
  }, []);

  const navHome = () => {
    router.push("/luxury/home");
  };

  const openSearch = () => {
    setSearchModalOpen(true);
  };

  const closeSearch = () => {
    setSearchModalOpen(false);
  };

  const openAccountModal = () => {
    const { size, type } = tabService.showAccountModal();
    if (type === "login") {
      router.push("/login");
    } else {
      router.push("/luxury/my");
    }
  };

  const openWishList = () => {
    const result = tabService.showWishesModal();
    if (result === "page") {
      router.push("/luxury/shop/favorite-list");
    } else if (result === "modal") {
      // TODO: Open wishlist modal when component is created
      router.push("/luxury/shop/favorite-list");
    } else {
      openAccountModal();
    }
  };

  const openMenu = () => {
    setMenuModalOpen(true);
  };

  const closeMenu = () => {
    setMenuModalOpen(false);
  };

  const handleMenuHover = (menuTitle: string) => {
    if (isDesktop) {
      setActiveMenu(menuTitle);
    }
  };

  const handleMenuLeave = () => {
    setActiveMenu(null);
  };

  const handleNavHome = (path: string) => {
    setActiveMenu(null);
    router.push(path);
  };

  // Render mobile/tablet web header
  if ((isMobileWeb || isTabletWeb) && !isLoading) {
    return (
      <>
        <header className={styles.header} ref={headerRef}>
        <div className={styles.toolbar}>
          <div className={styles.headerGrid}>
            <div className={styles.headerRow}>
              <div className={styles.logoCol} onClick={navHome}>
                <Image
                  src="/assets/img/home/logo1.png"
                  alt="Chic & Shop Qatar"
                  width={53}
                  height={57}
                  className={styles.logo}
                  priority
                />
              </div>
              <div className={styles.actionsCol}>
                {deviceWidth > 576 && (
                  <button
                    className={styles.searchBtn}
                    onClick={openSearch}
                    aria-label="Search"
                  >
                    <FiSearch />
                    {deviceWidth > 991 && <span>Search</span>}
                  </button>
                )}
                <button
                  className={styles.iconBtn}
                  onClick={openAccountModal}
                  aria-label="Account"
                >
                  <FiUser />
                </button>
                <button
                  className={styles.iconBtn}
                  onClick={openWishList}
                  aria-label="Wishlist"
                >
                  <FiHeart />
                  {wishCounts > 0 && (
                    <span className={`${styles.badge} ${wishCounts < 10 ? styles.badgeOne : styles.badgeTwo}`}>
                      {wishCounts}
                    </span>
                  )}
                </button>
                <Link href="/luxury/bags" className={styles.iconBtn} aria-label="Cart">
                  <FiShoppingBag />
                  {totalItemsInBag > 0 && (
                    <span className={`${styles.badge} ${totalItemsInBag < 10 ? styles.badgeOne : styles.badgeTwo}`}>
                      {totalItemsInBag}
                    </span>
                  )}
                </Link>
                <button
                  className={styles.menuBtn}
                  onClick={openMenu}
                  aria-label="Menu"
                >
                  <FiMenu />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <SearchModal isOpen={searchModalOpen} onClose={closeSearch} />
      {deviceWidth < 577 ? (
        <MobileMenuModal
          isOpen={menuModalOpen}
          onClose={closeMenu}
          genderMenus={menuItems}
        />
      ) : (
        <TabletMenuModal
          isOpen={menuModalOpen}
          onClose={closeMenu}
          genderMenus={menuItems}
        />
      )}
      </>
    );
  }

  // Render mobile/tablet app header (simplified for web)
  if ((isMobile || isTablet) && !isLoading) {
    return (
      <>
        <header className={`${styles.header} ${removeBorder ? styles.transBorder : ""}`} ref={headerRef}>
        <div className={styles.toolbar}>
          <div className={styles.headerGrid}>
            <div className={styles.headerRow}>
              <div className={styles.logoCol} onClick={navHome}>
                <Image
                  src="/assets/img/home/logo1.png"
                  alt="Chic & Shop Qatar"
                  width={53}
                  height={57}
                  className={styles.logo}
                  priority
                />
              </div>
              <div className={styles.actionsCol}>
                <button
                  className={styles.searchBtn}
                  onClick={openSearch}
                  aria-label="Search"
                >
                  <FiSearch />
                  {deviceWidth > 991 && <span>Search</span>}
                </button>
                <button
                  className={styles.iconBtn}
                  onClick={() => router.push("/luxury/notifications")}
                  aria-label="Notifications"
                >
                  <FiBell />
                  {/* TODO: Add notification badge */}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <SearchModal isOpen={searchModalOpen} onClose={closeSearch} />
      </>
    );
  }

  // Render desktop header
  if (isDesktop && !isLoading) {
    return (
      <>
        <header className={styles.desktopMenu} ref={headerRef}>
        <Image
          src="/assets/img/home/logo1.png"
          alt="Chic & Shop Qatar"
          width={53}
          height={57}
          className={styles.logoImg}
          onClick={navHome}
          priority
        />
        <div className={styles.menuWrapper}>
          {menuItems.map((menu, index) => (
            <div
              key={menu.title}
              className={styles.hoverWrapper}
              onMouseEnter={() => handleMenuHover(menu.title || "")}
              onMouseLeave={handleMenuLeave}
            >
              <button
                className={`${styles.mainMenuBtn} ${activeMenu === menu.title ? styles.activeMenu : ""}`}
                onClick={() => menu.path && handleNavHome(menu.path)}
              >
                <span>{menu.title}</span>
                <span className={styles.caretIcon}>▼</span>
              </button>
              {activeMenu === menu.title && menu.children && menu.children.length > 0 && (
                <div className={styles.megaMenu}>
                  <div className={styles.menuContent}>
                    {menu.children.map((child, childIndex) => (
                      <div key={childIndex} className={styles.menuCol}>
                        <div className={styles.menuContainer}>
                          <Link
                            href={child.path || "#"}
                            className={styles.menuHead}
                            onClick={() => handleMenuLeave()}
                          >
                            {child.title}
                          </Link>
                          {child.children && child.children.length > 0 && (
                            <ul className={styles.menuList}>
                              {child.children.map((subMenu, subIndex) => (
                                <li key={subIndex}>
                                  {subMenu.type === "link" && (
                                    <Link
                                      href={subMenu.path || "#"}
                                      className={styles.navLink}
                                      onClick={() => handleMenuLeave()}
                                    >
                                      {subMenu.title}
                                    </Link>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={styles.iconList}>
          <button
            className={styles.searchBtn}
            onClick={openSearch}
            aria-label="Search"
          >
            <FiSearch /> Search
          </button>
          <button
            className={styles.iconBtn}
            onClick={openAccountModal}
            aria-label="Account"
          >
            <FiUser />
          </button>
          <button
            className={styles.iconBtn}
            onClick={openWishList}
            aria-label="Wishlist"
          >
            <FiHeart />
            {wishCounts > 0 && (
              <span className={`${styles.badge} ${wishCounts < 10 ? styles.badgeOne : styles.badgeTwo}`}>
                {wishCounts}
              </span>
            )}
          </button>
          <Link href="/luxury/bags" className={styles.iconBtn} aria-label="Cart">
            <FiShoppingBag />
            {totalItemsInBag > 0 && (
              <span className={`${styles.badge} ${totalItemsInBag < 10 ? styles.badgeOne : styles.badgeTwo}`}>
                {totalItemsInBag}
              </span>
            )}
          </Link>
        </div>
      </header>
      <SearchModal isOpen={searchModalOpen} onClose={closeSearch} />
      </>
    );
  }

  // Loading state
  return null;
}

