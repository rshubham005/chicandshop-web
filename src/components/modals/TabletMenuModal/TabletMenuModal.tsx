/**
 * Tablet Menu Modal Component
 * Side drawer tablet menu with nested navigation
 * Replaces Angular TabletMenuModalComponent
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Modal } from "@/components/common/Modal";
import { navService, Menu } from "@/lib/services/navService";
import { useAuthStore } from "@/store/authStore";
import { useWishlistStore } from "@/store/wishlistStore";
import styles from "./styles.module.scss";

interface TabletMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  genderMenus?: Menu[];
}

export function TabletMenuModal({
  isOpen,
  onClose,
  genderMenus,
}: TabletMenuModalProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [menuItems, setMenuItems] = useState<Menu[]>(genderMenus || []);
  const [mainMenus, setMainMenus] = useState<Menu[]>([]);
  const [subMenus, setSubMenus] = useState<Menu[]>([]);
  const [genderMenuClickIdx, setGenderMenuClickIdx] = useState<number>(-1);
  const [mainMenuClickIdx, setMainMenuClickIdx] = useState<number>(-1);
  const [subMenuClickIdx, setSubMenuClickIdx] = useState<number>(-1);
  const { items: wishlistItems } = useWishlistStore();
  const { isAuthenticated, user } = useAuthStore();
  const wishCounts = wishlistItems.length;

  useEffect(() => {
    if (!genderMenus || genderMenus.length === 0) {
      const unsubscribe = navService.subscribe((items) => {
        setMenuItems(items);
      });
      return unsubscribe;
    } else {
      setMenuItems(genderMenus);
    }
  }, [genderMenus]);

  const genderClick = (menus: Menu[] | undefined, index: number) => {
    setMainMenus(menus || []);
    setGenderMenuClickIdx(index);
    setSubMenus([]);
    setMainMenuClickIdx(-1);
  };

  const allMenuClick = async () => {
    if (genderMenuClickIdx >= 0 && menuItems[genderMenuClickIdx]?.path) {
      onClose();
      router.push(menuItems[genderMenuClickIdx].path!);
    }
  };

  const menuClick = (menus: Menu[] | undefined, index: number) => {
    setSubMenus(menus || []);
    setMainMenuClickIdx(index);
    setSubMenuClickIdx(-1);
  };

  const subMenuClick = (path: string, index: number) => {
    setSubMenuClickIdx(index);
    onClose();
    router.push(path);
  };

  const allSubMenuClick = () => {
    if (mainMenuClickIdx >= 0 && mainMenus[mainMenuClickIdx]?.path) {
      onClose();
      router.push(mainMenus[mainMenuClickIdx].path!);
    }
  };

  const openWishList = () => {
    if (isAuthenticated && user?.displayName !== "Guest") {
      onClose();
      // TODO: Open wishlist modal
      // For now, navigate to page
      router.push("/luxury/shop/favorite-list");
    } else {
      onClose();
      // TODO: Open login modal
      router.push("/login");
    }
  };

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      className="modal-tablet-menu"
      showBackdrop={true}
    >
      <div className={styles.tabletMenu}>
        <div className={styles.menuContainer}>
          <div className={styles.menuGrid}>
            {/* Left Column - Gender Menus */}
            <div className={styles.genderColumn}>
              <ul className={styles.genderList}>
                {menuItems.map((menu, i) => (
                  <li key={menu.title}>
                    <button
                      className={`${styles.genderButton} ${
                        genderMenuClickIdx === i ? styles.menuHighlight : ""
                      }`}
                      onClick={() => genderClick(menu.children, i)}
                    >
                      {menu.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column - Main Categories and Subcategories */}
            {mainMenus.length > 0 && (
              <div className={styles.categoryColumn}>
                <button className={styles.viewAllButton} onClick={allMenuClick}>
                  VIEW ALL
                </button>
                <ul className={styles.categoryList}>
                  {mainMenus.map((menu, i) => (
                    <li key={menu.title} className={styles.categoryItem}>
                      <button
                        className={`${styles.categoryButton} ${
                          mainMenuClickIdx === i ? styles.menuHighlight : ""
                        }`}
                        onClick={() => menuClick(menu.children, i)}
                      >
                        {menu.title}
                      </button>

                      {/* Subcategories */}
                      {subMenus.length > 0 && mainMenuClickIdx === i && (
                        <ul className={styles.subCategoryList}>
                          <li>
                            <button
                              className={styles.viewAllButton}
                              onClick={allSubMenuClick}
                            >
                              VIEW ALL
                            </button>
                          </li>
                          {subMenus.map((subMenu, subIndex) => (
                            <li key={subMenu.title}>
                              <button
                                className={`${styles.subCategoryButton} ${
                                  subMenuClickIdx === subIndex
                                    ? styles.menuHighlight
                                    : ""
                                }`}
                                onClick={() =>
                                  subMenu.path &&
                                  subMenuClick(subMenu.path, subIndex)
                                }
                              >
                                {subMenu.title}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <div className={styles.footerLinks}>
            <button onClick={() => router.push("/luxury/shop/about")}>
              ABOUT US
            </button>
            <button onClick={() => router.push("/luxury/how-to-resell")}>
              HOW TO RESELL
            </button>
            <button onClick={() => router.push("/luxury/shop/faqs")}>
              FAQS
            </button>
            <button onClick={() => router.push("/luxury/shop/contact")}>
              CONTACT US
            </button>
          </div>

          <div className={styles.languageSelector}>
            <label>Language:</label>
            <select
              value={i18n.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className={styles.languageSelect}
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
            </select>
          </div>

          <div className={styles.version}>
            Version: {process.env.APP_VERSION || "2.0.9"}
          </div>
        </div>
      </div>
    </Modal>
  );
}

