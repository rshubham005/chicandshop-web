/**
 * Payment Fail Page
 * Displays error message when payment fails
 */
"use client";

import { useRouter } from "next/navigation";
import { paymentService } from "@/lib/services/paymentService";
import styles from "./styles.module.scss";

export default function PaymentFailPage() {
  const router = useRouter();
  const orderDetails = paymentService.getOrderDetails();

  const handleRetryPayment = () => {
    if (orderDetails.orderID) {
      // Navigate back to settle page to retry payment
      router.push("/luxury/shop/settle");
    } else {
      // Navigate to cart if no order
      router.push("/luxury/bags");
    }
  };

  const handleReturnToCart = () => {
    router.push("/luxury/bags");
  };

  return (
    <div className={styles.body}>
      <div className={styles.card}>
        <div className={styles.iconContainer}>
          <i className={styles.failIcon}>×</i>
        </div>
        <h1 className={styles.failTitle}>Fail!</h1>
        <p>Your payment failed.</p>
        <p className={styles.errorMessage}>
          Please try again or contact support if the problem persists.
        </p>
        <div className={styles.actions}>
          <button onClick={handleRetryPayment}>Retry Payment</button>
          <button onClick={handleReturnToCart}>Return to Cart</button>
        </div>
      </div>
    </div>
  );
}

