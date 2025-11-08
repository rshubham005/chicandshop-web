/**
 * Search Modal Component
 * Search functionality with category segments
 * Replaces Angular SearchModalComponent
 */
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiX } from "react-icons/fi";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { navService, Menu } from "@/lib/services/navService";
import { Modal } from "@/components/common/Modal";
import styles from "./styles.module.scss";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const { width: deviceWidth } = usePlatform();
  const [menuItems, setMenuItems] = useState<Menu[]>([]);
  const [segmentModel, setSegmentModel] = useState<string>("shopWomen");
  const [query, setQuery] = useState<string>("");
  const [queryStr, setQueryStr] = useState<string>("");
  const [loaded, setLoaded] = useState<boolean>(false);
  const [genderList, setGenderList] = useState<any[]>([]);
  const [selectedGenderId, setSelectedGenderId] = useState<string>("");
  const [activeRefine, setActiveRefine] = useState<string>("");

  useEffect(() => {
    const unsubscribe = navService.subscribe((items) => {
      setMenuItems(items);
    });

    // TODO: Load genders from API
    // For now, use default genders
    setGenderList([
      { id: "women", name: "Women" },
      { id: "men", name: "Men" },
      { id: "girl", name: "Girl" },
      { id: "boy", name: "Boy" },
      { id: "lifestyle", name: "Lifestyle" },
    ]);

    return unsubscribe;
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setLoaded(false);
      setQueryStr("");
      return;
    }

    const timer = setTimeout(() => {
      performSearch(query);
    }, 1500);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = (searchQuery: string) => {
    if (deviceWidth < 577) {
      // Mobile search
      const genderId = selectedGenderId || "5eeb241cdac2df2948a6e2e5";
      if (searchQuery.trim() !== "") {
        const queryString = `?titleQuery=${searchQuery}&genderId=${genderId}`;
        setQueryStr(queryString);
        setLoaded(true);
        // TODO: Trigger search results update
      } else {
        setLoaded(false);
      }
    } else {
      // Desktop/Tablet search
      if (searchQuery.trim() !== "") {
        const queryString = `?titleQuery=${searchQuery}`;
        setQueryStr(queryString);
        setLoaded(true);
        // TODO: Trigger search results update
      } else {
        setLoaded(false);
      }
    }
  };

  const searchByKeyword = () => {
    performSearch(query);
  };

  const segmentChanged = (value: string) => {
    setSegmentModel(value);
    const selectedGender = value.replace("shop", "").toLowerCase();
    const gender = genderList.find((g) => g.name.toLowerCase() === selectedGender);
    if (gender) {
      setSelectedGenderId(gender.id);
      searchByKeyword();
    }
  };

  const makeMenuTitle = (menuTitle: string): string => {
    return menuTitle
      .toLowerCase()
      .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
        return index === 0 ? word.toLowerCase() : word.toUpperCase();
      })
      .replace(/\s+/g, "");
  };

  const isActive = (tabTitle: string): boolean => {
    const segment = segmentModel.replace("shop", "").toLowerCase();
    const menu = tabTitle.replace("SHOP ", "").toLowerCase();
    return segment === menu;
  };

  const refine = (genderId: string) => {
    if (queryStr !== "") {
      let newQueryStr = queryStr;
      if (activeRefine !== "") {
        newQueryStr = queryStr.split("&genderId=")[0];
      }
      newQueryStr = newQueryStr + "&genderId=" + genderId;
      setQueryStr(newQueryStr);
      setLoaded(true);
      setActiveRefine(genderId);
      // TODO: Trigger search results update
    }
  };

  const handleClose = () => {
    setQuery("");
    setQueryStr("");
    setLoaded(false);
    onClose();
  };

  // Mobile version
  if (deviceWidth < 577) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        size="full"
        className="modal-fullscreen"
        showBackdrop={true}
        closeOnBackdropClick={false}
      >
        <div className={styles.mobileSearch}>
          <div className={styles.searchHeader}>
            <button className={styles.backButton} onClick={handleClose}>
              <FiArrowLeft />
            </button>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search for products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  searchByKeyword();
                }
              }}
            />
            {query && (
              <button className={styles.clearButton} onClick={() => setQuery("")}>
                Clear
              </button>
            )}
          </div>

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

          <div className={styles.searchContent}>
            {menuItems.map((menuItem) => {
              const segmentValue = makeMenuTitle(menuItem.title || "");
              if (segmentModel === segmentValue && loaded) {
                return (
                  <div key={menuItem.title} className={styles.searchResults}>
                    {/* TODO: Add CollectionComponent when created */}
                    <p>Search results for: {query}</p>
                    <p>Category: {menuItem.title}</p>
                    <p>Query: {queryStr}</p>
                  </div>
                );
              }
              return null;
            })}
            {!loaded && (
              <div className={styles.placeholder}>
                <p>Start typing to search...</p>
              </div>
            )}
          </div>
        </div>
      </Modal>
    );
  }

  // Desktop/Tablet version
  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="full"
      className="modal-fullscreen"
      showBackdrop={true}
    >
      <div className={styles.desktopSearch}>
        <div className={styles.searchHeader}>
          <div className={styles.inputRow}>
            <input
              type="text"
              className={styles.tdSearchInput}
              placeholder="Search for products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  searchByKeyword();
                }
              }}
            />
            <button className={styles.closeButton} onClick={handleClose}>
              <FiX size={24} />
            </button>
          </div>

          <div className={styles.suggestionRow}>
            {!loaded && (
              <div className={styles.suggestions}>
                <h5>
                  SUGGESTIONS: <span>Handbag Watch Sneakers Gown ....</span>
                </h5>
              </div>
            )}

            {loaded && (
              <div className={styles.refineContainer}>
                <span className={styles.refineLabel}>REFINE: </span>
                <div className={styles.refineButtons}>
                  {genderList.map((gender) => (
                    <button
                      key={gender.id}
                      className={`${styles.refineButton} ${
                        activeRefine === gender.id ? styles.activeRefine : ""
                      }`}
                      onClick={() => refine(gender.id)}
                    >
                      {gender.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.searchContent}>
          {loaded && (
            <div className={styles.searchResults}>
              {/* TODO: Add CollectionComponent when created */}
              <p>Search results for: {query}</p>
              <p>Query: {queryStr}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

