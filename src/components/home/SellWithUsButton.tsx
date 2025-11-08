"use client";

import { useRouter } from "next/navigation";
import styles from "./SellWithUsButton.module.scss";

export function SellWithUsButton() {
  const router = useRouter();

  const handleClick = () => {
    router.push("/luxury/shop/resell");
  };

  return (
    <button className={styles.sellButton} onClick={handleClick}>
      SELL WITH US
    </button>
  );
}

