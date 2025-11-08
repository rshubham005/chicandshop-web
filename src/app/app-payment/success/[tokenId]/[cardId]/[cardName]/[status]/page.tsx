/**
 * Payment Success Page
 * Displays order confirmation after successful payment
 */
"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { paymentService } from "@/lib/services/paymentService";
import { cartService } from "@/lib/services/cartService";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { Loader } from "@/components/common/Loader";
import styles from "./styles.module.scss";

export default function PaymentSuccessPage() {
  const params = useParams();
  const router = useRouter();
  const { clearCart } = useCartStore();
  const { showToast } = useUIStore.getState();

  const tokenId = params.tokenId as string;
  const cardId = params.cardId as string;
  const cardName = params.cardName as string;
  const status = params.status as string;

  // Get payment order details
  const orderDetails = paymentService.getOrderDetails();

  // Update order with payment token
  const { isLoading, data: updatedOrder } = useQuery({
    queryKey: ["update-order-payment", tokenId],
    queryFn: async () => {
      if (!orderDetails.orderID) {
        throw new Error("Order ID not found");
      }

      const paymentToken = {
        id: tokenId,
        card: {
          id: cardId,
          name: decodeURIComponent(cardName),
        },
        paymentStatus: status,
      };

      // Update order with payment token
      const order = await paymentService.updateOrderWithPayment(
        orderDetails.orderID.toString(),
        paymentToken
      );

      // Add order history
      const historyModel = {
        server0_user_id: orderDetails.orderID, // TODO: Get actual user ID
        server1_c_order_id: orderDetails.orderID,
        server1_order_status_id: 2, // Confirmed
        server1_payment_status_id: 2, // Paid
        message: "",
        response: "",
        hasResponded: false,
        viewed: false,
      };

      await paymentService.addOrderHistory(historyModel);

      // Clear cart and payment details
      cartService.clearCart();
      paymentService.resetOrderDetails();
      clearCart();

      showToast("Payment successful! Order confirmed.");

      return order;
    },
    enabled: !!tokenId && !!orderDetails.orderID,
    staleTime: 0,
  });

  useEffect(() => {
    if (updatedOrder) {
      // Redirect to order detail page after a short delay
      const timer = setTimeout(() => {
        router.push(`/luxury/my/orders/${orderDetails.orderID}`);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [updatedOrder, orderDetails.orderID, router]);

  if (isLoading) {
    return (
      <div className={styles.container}>
        <Loader />
        <p className={styles.message}>Processing your payment...</p>
      </div>
    );
  }

  return (
    <div className={styles.body}>
      <div className={styles.card}>
        <div className={styles.iconContainer}>
          <i className={styles.checkmark}>✓</i>
        </div>
        <h1>Success</h1>
        <p>Your payment is successful!</p>
        {orderDetails.reference && (
          <p className={styles.orderRef}>Order Reference: {orderDetails.reference}</p>
        )}
        <div className={styles.actions}>
          <button onClick={() => router.push(`/luxury/my/orders/${orderDetails.orderID}`)}>
            View Order
          </button>
          <button onClick={() => router.push("/luxury/home")}>Continue Shopping</button>
        </div>
      </div>
    </div>
  );
}

