/**
 * Mobile Menu Modal Component
 * Full-screen mobile menu with categories
 * Replaces Angular MobileMenuModalComponent
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FiX, FiSearch, FiChevronRight } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { Modal } from "@/components/common/Modal";
import { navService, Menu } from "@/lib/services/navService";
import { useWishlistStore } from "@/store/wishlistStore";
import { SearchModal } from "../SearchModal";
import styles from "./styles.module.scss";

interface MobileMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  genderMenus?: Menu[];
}

export function MobileMenuModal({
  isOpen,
  onClose,
  genderMenus,
}: MobileMenuModalProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [menuItems, setMenuItems] = useState<Menu[]>(genderMenus || []);
  const [segmentModel, setSegmentModel] = useState<string>("shopWomen");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const { items: wishlistItems } = useWishlistStore();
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

  useEffect(() => {
    if (menuItems.length > 0) {
      setSegmentModel(makeMenuTitle(menuItems[0].title || "SHOP WOMEN"));
    }
  }, [menuItems]);

  const navHome = () => {
    router.push("/luxury/home");
    onClose();
  };

  const openSearchModal = () => {
    setSearchModalOpen(true);
  };

  const closeSearchModal = () => {
    setSearchModalOpen(false);
  };

  const makeMenuTitle = (menuTitle: string): string => {
    return menuTitle
      .toLowerCase()
      .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
        return index === 0 ? word.toLowerCase() : word.toUpperCase();
      })
      .replace(/\s+/g, "");
  };

  const segmentChanged = (value: string) => {
    setSegmentModel(value);
  };

  const openAll = (menuItem: Menu) => {
    if (menuItem.path) {
      router.push(menuItem.path);
      onClose();
    }
  };

  const openSubMenu = (children: Menu) => {
    if (children.path) {
      router.push(children.path);
      onClose();
    }
  };

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="full"
        className="modal-fullscreen"
        showBackdrop={true}
        closeOnBackdropClick={false}
      >
        <div className={styles.mobileMenu}>
          {/* Header */}
          <div className={styles.header}>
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
                  className={styles.closeButton}
                  onClick={onClose}
                  aria-label="Close menu"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className={styles.searchBar}>
            <button className={styles.searchButton} onClick={openSearchModal}>
              <FiSearch size={20} />
              <span>Search for products...</span>
            </button>
          </div>

          {/* Segment Buttons */}
          <div className={styles.segmentContainer}>
            <div className={styles.segments}>
              {menuItems.map((menuItem) => {
                const segmentValue = makeMenuTitle(menuItem.title || "");
                return (
                  <button
                    key={menuItem.title}
                    className={`${styles.segmentButton} ${
                      segmentModel === segmentValue ? styles.active : ""
                    }`}
                    onClick={() => segmentChanged(segmentValue)}
                  >
                    {menuItem.title?.replace("SHOP ", "")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Menu Content */}
          <div className={styles.menuContent}>
            <div className={styles.menuSwitch}>
              {menuItems.map((menuItem) => {
                const segmentValue = makeMenuTitle(menuItem.title || "");
                if (segmentModel !== segmentValue) return null;

                return (
                  <div key={menuItem.title} className={styles.menuContainer}>
                    <ul className={styles.menuList}>
                      <li className={styles.menuItem}>
                        <button
                          className={styles.menuLink}
                          onClick={() => openAll(menuItem)}
                        >
                          <span>View All</span>
                          <FiChevronRight />
                        </button>
                      </li>
                      {menuItem.children?.map((child, index) => (
                        <li key={index} className={styles.menuItem}>
                          <button
                            className={styles.menuLink}
                            onClick={() => openSubMenu(child)}
                          >
                            <span>{child.title}</span>
                            <FiChevronRight />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Menu Footer */}
            <div className={styles.menuFooter}>
              <div className={styles.footerLinks}>
                <Link href="/luxury/shop/about" onClick={onClose}>
                  ABOUT US
                </Link>
                <Link href="/luxury/how-to-resell" onClick={onClose}>
                  HOW TO RESELL
                </Link>
                <Link href="/luxury/shop/faqs" onClick={onClose}>
                  FAQS
                </Link>
                <Link href="/luxury/shop/contact" onClick={onClose}>
                  CONTACT US
                </Link>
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
        </div>
      </Modal>

      {/* Search Modal */}
      <SearchModal isOpen={searchModalOpen} onClose={closeSearchModal} />
    </>
  );
}

