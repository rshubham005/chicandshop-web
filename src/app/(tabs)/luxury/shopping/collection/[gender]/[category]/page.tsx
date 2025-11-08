"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Collection } from "@/components/shopping/Collection";
import { CustomHeader } from "@/components/layout/CustomHeader";
import { CustomFooter } from "@/components/layout/CustomFooter";
import styles from "./styles.module.scss";

export default function CollectionPage() {
  const params = useParams();
  const router = useRouter();
  const gender = params?.gender as string;
  const category = params?.category as string;

  const [categories, setCategories] = useState<any[]>([]);
  const [hasFilter, setHasFilter] = useState(false);

  const handleCategoriesChange = (newCategories: any[]) => {
    setCategories(newCategories);
  };

  const handleFilterChange = (hasFilter: boolean) => {
    setHasFilter(hasFilter);
  };

  return (
    <div className={styles.collectionPage}>
      <CustomHeader />
      <header className={styles.viewHeader}>
        <div className={styles.menuToolbar}>
          <div className={styles.filterRow}>
            <div className={styles.filterCol}>
              {/* Filter button will be handled by Collection component */}
            </div>
            <div className={styles.viewCol}>
              {/* View toggle will be handled by Collection component */}
            </div>
          </div>
        </div>
      </header>
      <main className={styles.collectionContent}>
        <Collection
          gender={gender}
          category={category}
          onCategoriesChange={handleCategoriesChange}
          onFilterChange={handleFilterChange}
        />
      </main>
      <CustomFooter />
    </div>
  );
}

