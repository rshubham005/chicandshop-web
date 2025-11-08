/**
 * Cart/Bags Page
 * Displays cart items, allows quantity management, coupon application, and address selection
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { cartService } from "@/lib/services/cartService";
import { settingsService } from "@/lib/services/settingsService";
import { collectionService } from "@/lib/services/collectionService";
import { EmptyState } from "@/components/common/EmptyState";
import styles from "./styles.module.scss";
import { CartItem } from "@/types";

export default function BagsPage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { isDesktop, width: deviceWidth } = usePlatform();

  const [loaded, setLoaded] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [bagList, setBagList] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Fetch options for currency and colors
  const { data: options = [] } = useQuery({
    queryKey: ["options"],
    queryFn: () => settingsService.getOptions(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Fetch brands for brand names
  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => settingsService.getBrands(),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Fetch user addresses if logged in
  const { data: addressList = [] } = useQuery({
    queryKey: ["user-addresses", user?.id],
    queryFn: () => (user?.id ? cartService.getUserAddresses(user.id) : []),
    enabled: !!isAuthenticated && !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (options.length > 0) {
      setLoaded(true);
    }
  }, [options]);

  useEffect(() => {
    // Get selected coupon from cartService
    const coupon = cartService.getSelectedCoupon();
    setSelectedCoupon(coupon || null);

    // Get selected address from cartService
    const address = cartService.getSelectedAddress();
    setSelectedAddress(address || null);

    // Update bag list with brand names
    const updatedBagList = items.map((item: CartItem) => {
      const brand = collectionService.getProductBrand(item.good?.brand, brands);
      return {
        ...item,
        brandName: brand?.name?.en || "",
      };
    });

    setBagList(updatedBagList);

    // Calculate totals
    const totals = cartService.calculateTotals(updatedBagList, 0, coupon);
    setTotal(totals.total);
    setDiscountAmount(totals.discount);
  }, [items, brands, selectedCoupon]);

  const handleQuantityChange = (item: CartItem, newQuantity: number) => {
    if (newQuantity < 1) return;
    if (newQuantity > item.stockQty) {
      newQuantity = item.stockQty;
    }

    updateQuantity(item._id, newQuantity);
    cartService.updateQuantity(item._id, newQuantity);
  };

  const handleDelete = (item: CartItem) => {
    removeItem(item._id);
    cartService.removeFromCart(item.id, item.size, item.variant);
  };

  const getVariant = (variant: string): string => {
    if (!variant) return "";
    if (variant.includes(":")) {
      const [type, value] = variant.split(":");
      if (type === "color") {
        const colorOptions = options[0]?.colors || [];
        const color = colorOptions.find((c: any) => c._id === value);
        return color ? `Color: ${color.en || color.name || value}` : variant;
      }
      return `${type}: ${value}`;
    }
    return variant;
  };

  const formatSize = (size: string): string => {
    if (!size) return "";
    return size
      .toLowerCase()
      .split("x")
      .join(" x ")
      .split("(")
      .join("(")
      .split("-")
      .join(" ")
      .toUpperCase();
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("en-QA", {
      style: "currency",
      currency: "QAR",
      minimumFractionDigits: 2,
    }).format(price);
  };

  const handleShowCoupons = () => {
    // TODO: Open coupon modal
    router.push("/luxury/bags?coupon=true");
  };

  const handleShowAddress = async () => {
    if (bagList.length === 0) {
      // TODO: Show alert
      return;
    }

    if (!isAuthenticated) {
      // TODO: Show address options modal (guest vs login)
      router.push("/login?redirect=/luxury/bags");
      return;
    }

    if (addressList.length === 0) {
      // TODO: Show new address modal
      router.push("/luxury/my/address/new");
      return;
    }

    // TODO: Show address list modal
    router.push("/luxury/bags?address=true");
  };

  const handleProceedToCheckout = () => {
    if (!selectedAddress) {
      // TODO: Show alert
      return;
    }
    router.push("/luxury/shop/settle");
  };

  const handleShopMore = () => {
    router.push("/luxury/home");
  };

  if (!loaded) {
    return null;
  }

  return (
    <div className={styles.pageContainer}>
        <div className={styles.header}>
          <button onClick={() => router.back()} className={styles.backButton}>
            Back
          </button>
          <button onClick={handleShopMore} className={styles.shopMoreButton}>
            Shop More
          </button>
          <h2 className={styles.pageTitle}>Cart</h2>
        </div>

        <div className={styles.content}>
          {bagList.length > 0 ? (
            <div className={styles.cartGrid}>
              <div className={styles.cartTable}>
                <div className={styles.tableHead}>
                  <div className={styles.colImage}></div>
                  <div className={styles.colItem}>Item</div>
                  <div className={styles.colPrice}>Price</div>
                  <div className={styles.colQty}>Qty.</div>
                  <div className={styles.colSubtotal}>Subtotal</div>
                </div>

                {bagList.map((item, index) => (
                  <div key={`${item.id}-${item.size}-${item.variant}-${index}`} className={styles.itemCard}>
                    <div className={styles.itemRow}>
                      <div className={styles.productImgCol}>
                        <Image
                          src={item.img || "/assets/img/placeholder.png"}
                          alt={item.name}
                          width={120}
                          height={120}
                          className={styles.productFrame}
                        />
                      </div>
                      <div className={styles.detailTable}>
                        <table>
                          <tbody>
                            <tr>
                              <td colSpan={2}>
                                <h1>{item.name.toUpperCase()}</h1>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <span>BRAND:</span>
                              </td>
                              <td>{item.brandName || ""}</td>
                            </tr>
                            {item.variant && (
                              <tr>
                                <td>
                                  <span>{getVariant(item.variant).split(":")[0]?.toUpperCase()}:</span>
                                </td>
                                <td>{getVariant(item.variant).split(":")[1] || getVariant(item.variant)}</td>
                              </tr>
                            )}
                            <tr>
                              <td>
                                <span>SIZE:</span>
                              </td>
                              <td>{formatSize(item.size)}</td>
                            </tr>
                            <tr>
                              <td>
                                <span>Product Code:</span>
                              </td>
                              <td>{item._id}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div className={styles.price}>{formatPrice(item.price)}</div>
                      <div className={styles.qtyInput}>
                        <div className={styles.qtyManage}>
                          <input
                            type="number"
                            className={styles.inputNumber}
                            value={item.num}
                            min={1}
                            max={item.stockQty}
                            readOnly
                          />
                          <div className={styles.qtyButtons}>
                            <button
                              className={styles.increment}
                              disabled={item.num >= item.stockQty}
                              onClick={() => handleQuantityChange(item, item.num + 1)}
                            >
                              +
                            </button>
                            <button
                              className={styles.decrement}
                              disabled={item.num <= 1}
                              onClick={() => handleQuantityChange(item, item.num - 1)}
                            >
                              –
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className={styles.subtotal}>{formatPrice(item.price * item.num)}</div>
                    </div>
                    <button className={styles.removeButton} onClick={() => handleDelete(item)}>
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className={styles.summaryCol}>
                <div className={styles.summary}>
                  <div className={styles.summaryTotalItems}>
                    <span>Amount and Delivery address</span>
                  </div>
                  <div className={styles.summarySubtotal}>
                    <div className={styles.subtotalTitle}>Subtotal</div>
                    <div className={styles.totalValue}>
                      {bagList.length > 0 ? formatPrice(total + discountAmount) : formatPrice(0)}
                    </div>
                    {selectedCoupon?.code && (
                      <div className={styles.summaryPromo}>
                        <div className={styles.promoTitle}>
                          {selectedCoupon.code} ({selectedCoupon.discount}%)
                        </div>
                        <div className={styles.promoValue}>- {formatPrice(discountAmount)}</div>
                      </div>
                    )}
                  </div>
                  <div className={styles.summaryTotal}>
                    <div className={styles.totalTitle}>Total</div>
                    <div className={styles.totalValue}>
                      {bagList.length > 0 ? formatPrice(total) : formatPrice(0)}
                    </div>
                  </div>
                  <div className={styles.promoRow}>
                    <button className={styles.promoButton} onClick={handleShowCoupons}>
                      <span>+</span> ADD PROMOCODE
                    </button>
                  </div>
                  <div className={styles.summaryDelivery}>
                    <button className={styles.checkoutBtn} onClick={handleShowAddress}>
                      <span>SELECT DELIVERY ADDRESS</span>
                      <span className={styles.caretIcon}>▼</span>
                    </button>
                    {selectedAddress && (
                      <div className={styles.selectedAddress}>
                        <p>
                          {selectedAddress.firstname} {selectedAddress.lastname}, {selectedAddress.phone},{" "}
                          {selectedAddress.line_1}, {selectedAddress.city},{" "}
                          {selectedAddress.state_province_country || ""}, {selectedAddress.country}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className={styles.summaryCheckout}>
                    <button
                      className={styles.checkoutBtn}
                      disabled={!selectedAddress}
                      onClick={handleProceedToCheckout}
                    >
                      GO TO SECURE CHECKOUT
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.emptyBag}>
              <EmptyState
                image="/assets/img/my/no-product.png"
                title="Empty Cart"
                message="Your bag is empty. Please add some items in your bag."
              />
            </div>
          )}
        </div>
      </div>
  );
}

