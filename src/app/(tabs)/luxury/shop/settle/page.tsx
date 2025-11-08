/**
 * Checkout/Settle Page
 * Displays cart summary, shipping address, payment method selection, and order creation
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { cartService } from "@/lib/services/cartService";
import { settingsService } from "@/lib/services/settingsService";
import { collectionService } from "@/lib/services/collectionService";
import { productService } from "@/lib/services/productService";
import { useUIStore } from "@/store/uiStore";
import { EmptyState } from "@/components/common/EmptyState";
import { Loader } from "@/components/common/Loader";
import { CommonPayment } from "@/components/payment/CommonPayment";
import styles from "./styles.module.scss";
import { CartItem } from "@/types";

export default function SettlePage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { showToast, showAlert } = useUIStore.getState();
  const { width: deviceWidth } = usePlatform();

  const [loaded, setLoaded] = useState(false);
  const [bagList, setBagList] = useState<CartItem[]>([]);
  const [addressModel, setAddressModel] = useState<any>(null);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [amount, setAmount] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freight, setFreight] = useState(0);
  const [shippingCompany, setShippingCompany] = useState("");
  const [shippingMethod, setShippingMethod] = useState("");
  const [payType, setPayType] = useState("");
  const [comments, setComments] = useState("");
  const [isOutOfStock, setIsOutOfStock] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    // Get selected coupon and address from cartService
    const coupon = cartService.getSelectedCoupon();
    setSelectedCoupon(coupon || null);

    const address = cartService.getSelectedAddress();
    setAddressModel(address || null);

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
    const totals = cartService.calculateTotals(updatedBagList, freight, coupon);
    setAmount(totals.subtotal);
    setDiscountAmount(totals.discount);

    // Calculate shipping fees
    if (address) {
      calculateShippingFees(address);
    }
  }, [items, brands, freight, selectedCoupon, addressModel]);

  const calculateShippingFees = (address: any) => {
    const city = address.city;
    const localCities = [
      "Al Khor",
      "Al Dhakhira / Al Thakhira-Simaisma",
      "Al Ruwais / Madinat Al Shamal",
      "Al Sakhama",
      "Al-Shahaniya",
      "Abu Nakhla",
      "Other",
      "Umm Qarn",
      "Umm Salal Ali",
      "Umsalal Mohammed",
      "Dukhan",
      "Mesaeidd",
    ];

    if (localCities.includes(city)) {
      setFreight(100);
      setShippingCompany("Door To Door");
      setShippingMethod("local");
    } else {
      setFreight(50);
      setShippingCompany("Door To Door");
      setShippingMethod("local");
    }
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

  const handleAddress = () => {
    // TODO: Open address selection modal
    router.push("/luxury/bags?address=true");
  };

  const handleCheckStock = async () => {
    setIsSubmitting(true);
    setIsOutOfStock(false);

    try {
      const validation = await cartService.validateStock(bagList);

      if (!validation.valid) {
        // Remove out of stock items
        validation.outOfStockItems.forEach((item) => {
          removeItem(item._id);
          cartService.removeFromCart(item.id, item.size, item.variant);
          showToast(`${item.name} was just sold.`);
        });

        // Update quantities for items with insufficient stock
        validation.updatedItems.forEach((item) => {
          if (item.num !== bagList.find((i) => i._id === item._id)?.num) {
            updateQuantity(item._id, item.num);
            cartService.updateQuantity(item._id, item.num);
            showToast(`${item.name} quantity updated to available stock.`);
          }
        });

        setIsOutOfStock(true);
        setIsSubmitting(false);
        return;
      }

      // All items are valid, proceed to create order
      await createOrder(validation.updatedItems);
    } catch (error: any) {
      console.error("Stock validation error:", error);
      showAlert("Error validating stock. Please try again.");
      setIsSubmitting(false);
    }
  };

  const createOrder = async (orderItems: CartItem[]) => {
    if (!addressModel || !user) {
      showAlert("Please select a delivery address");
      setIsSubmitting(false);
      return;
    }

    try {
      // Create order model
      const orderModel = {
        order_invoice_prefix: "CO",
        tax: 0,
        nb_items: orderItems.reduce((sum, item) => sum + item.num, 0),
        server0_user_id: user.id,
        firstname: user.firstname || "",
        lastname: user.lastname || "",
        telephone: user.phone || "",
        email: user.email || "",
        server1_shipping_address_id: parseInt(addressModel.id || addressModel._id),
        shipping_company: shippingCompany,
        shipping_method: shippingMethod,
        shipping_method_key: "",
        shipping_fees: freight,
        server1_payment_address_id: parseInt(addressModel.id || addressModel._id),
        payment_method: payType || "Credit Card",
        payment_method_key: "qnb",
        payment_fees: 0,
        comment: comments,
        language_key: "en",
        totalWOtax: amount,
        totalWItax: amount + freight - discountAmount,
        total: amount + freight - discountAmount,
        currency: "QAR",
        discount: discountAmount,
        ...(selectedCoupon?.id && { customer_coupon_id: selectedCoupon.id }),
      };

      // Create order details
      const orderDetails = orderItems.map((item, index) => ({
        server0_user_id: user.id,
        server1_c_order_id: 0, // Will be set after order creation
        server0_product_id: item.id,
        quantity: item.num,
        price_pu: item.price,
        amount: item.num * item.price,
        detailPrice: item.price,
        size: item.size,
        variant: item.variant,
        item_number: index + 1,
        language_key: "en",
        server1_stock_id: item.stockId,
      }));

      // Create order
      const order = await cartService.createOrder(orderModel, orderDetails);

      // Open payment
      if ((window as any).__openPayment) {
        await (window as any).__openPayment(order);
      } else {
        // Fallback: redirect to payment page
        showToast("Order created successfully!");
        router.push(`/luxury/my/orders/${order.id}`);
      }
    } catch (error: any) {
      console.error("Create order error:", error);
      showAlert(error.response?.data?.message || error.message || "Failed to create order");
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!addressModel) {
      showAlert("Please choose a delivery address");
      return;
    }

    if (!payType) {
      showAlert("Please select a payment method");
      return;
    }

    await handleCheckStock();
  };

  if (!loaded) {
    return <Loader />;
  }

  if (bagList.length === 0) {
    return (
      <div className={styles.pageContainer}>
        <EmptyState
          image="/assets/img/my/no-product.png"
          title="No item in bag"
          message="Your cart is empty. Please add some items to proceed with checkout."
        />
      </div>
    );
  }

  const total = amount + freight - discountAmount;

  return (
    <div className={styles.pageContainer}>
        <div className={styles.header}>
          <button onClick={() => router.back()} className={styles.backButton}>
            Back
          </button>
          <button onClick={() => router.push("/luxury/home")} className={styles.shopMoreButton}>
            Shop More
          </button>
          <h2 className={styles.pageTitle}>Confirm & Pay</h2>
        </div>

        <div className={styles.content}>
          {bagList.map((item, index) => (
            <div key={`${item.id}-${item.size}-${item.variant}-${index}`} className={styles.itemContainer}>
              <div className={styles.imageCol}>
                <div className={styles.itemImage}>
                  <Image
                    src={item.img || "/assets/img/placeholder.png"}
                    alt={item.name}
                    width={200}
                    height={200}
                    className={styles.productImage}
                  />
                </div>
              </div>
              <div className={styles.descCol}>
                <div className={styles.itemTitle}>{item.name}</div>
                <div className={styles.priceRow}>
                  <div className={styles.itemPrice}>{formatPrice(item.price)}</div>
                  <div className={styles.itemQuantity}>Quantity: {item.num}</div>
                </div>
                <div className={styles.itemDescription}>
                  <ul>
                    <li>
                      <div>Brand: {item.brandName || ""}</div>
                    </li>
                    {item.variant && (
                      <li>
                        <div className={styles.evenInfo}>{getVariant(item.variant)}</div>
                      </li>
                    )}
                    <li>
                      <div>
                        Size: {formatSize(item.size)}
                      </div>
                    </li>
                    {item.good?.langForms?.[0]?.description && (
                      <li>
                        <div>{item.good.langForms[0].description.split("->")[0]}</div>
                        {item.good.langForms[0].description.split("->").slice(1).map((desc: string, i: number) => (
                          <ul key={i}>
                            <li>{desc}</li>
                          </ul>
                        ))}
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          ))}

          <div className={styles.paymentContainer}>
            <div className={styles.paymentShipping}>
              <div className={styles.paymentTitle}>
                <span>Shipping Information</span>
                <button className={styles.addressEdit} onClick={handleAddress}>
                  <span>✎</span>
                </button>
              </div>
              {addressModel ? (
                <div className={styles.detailsUser}>
                  <div className={styles.userName}>
                    <span>👤</span>
                    <span>
                      {addressModel.firstname} {addressModel.lastname}
                    </span>
                  </div>
                  <div className={styles.userAddress} onClick={handleAddress}>
                    <span>📍</span>
                    <span>
                      {addressModel.line_1}, {addressModel.city}, {addressModel.country}
                    </span>
                  </div>
                  <div className={styles.userPhone}>
                    <span>📞</span>
                    {addressModel.phone}
                  </div>
                  <div className={styles.deliveryInfo}>
                    <h6>Delivery</h6>
                    <div>{shippingCompany}</div>
                  </div>
                </div>
              ) : (
                <div className={styles.noAddress}>
                  <button onClick={handleAddress}>Select Address</button>
                </div>
              )}
            </div>

            <div className={styles.paymentCol}>
              <div className={styles.paymentTitle}>Payment</div>
              <div className={styles.paymentSummary}>
                <div>
                  <span>Amount</span>
                  <span className={styles.price}>{formatPrice(amount + discountAmount)}</span>
                </div>
                <div>
                  <span>Delivery Fees</span>
                  <span className={styles.price}>{formatPrice(freight)}</span>
                </div>
                <div>
                  <span>Tax</span>
                  <span className={styles.price}>{formatPrice(0)}</span>
                </div>
                {selectedCoupon?.code && (
                  <div>
                    <span>
                      {selectedCoupon.code} ({selectedCoupon.discount}%)
                    </span>
                    <span className={styles.price}>- {formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div>
                  <span>
                    <span className={styles.titleItem}>Total </span>
                    <span>(VAT Incl.)</span>
                  </span>
                  <span className={styles.price}>{formatPrice(total)}</span>
                </div>
              </div>

              <CommonPayment
                user={user}
                isApp={false}
                bagList={bagList}
                deviceWidth={deviceWidth}
                selectedCoupon={selectedCoupon}
                onPayTypeSelect={(type) => setPayType(type)}
                onPaymentOpen={async (order) => {
                  // Handle payment opening
                  if ((window as any).__openPayment) {
                    await (window as any).__openPayment(order);
                  }
                }}
              />

              <div className={styles.submitPayContainer}>
                <button
                  className={styles.submitBtn}
                  disabled={!addressModel || bagList.length < 1 || !payType || isSubmitting}
                  onClick={handleSubmit}
                >
                  {isSubmitting ? "Processing..." : "Go to Payment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

