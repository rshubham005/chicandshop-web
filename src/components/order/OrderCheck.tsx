/**
 * Order Check Component
 * Verifies payment and updates order status
 * Replaces Angular OrderCheckComponent
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { paymentService } from "@/lib/services/paymentService";
import { cartService } from "@/lib/services/cartService";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Loader } from "@/components/common/Loader";
import styles from "./styles.module.scss";

interface OrderCheckProps {
  message: string;
  pun: string;
}

export function OrderCheck({ message, pun }: OrderCheckProps) {
  const router = useRouter();
  const { clearCart } = useCartStore();
  const { setUser } = useAuthStore.getState();
  const [paymentToken, setPaymentToken] = useState<any>(null);
  const [order, setOrder] = useState<any>(null);
  const [user, setUserState] = useState<any>(null);
  const [cartItems, setCartItems] = useState<any[]>([]);

  // Extract order ID from PUN
  const orderId = pun ? pun.slice(6, pun.length) : null;

  // Check payment status
  const isSuccess = message?.includes("success");

  // Get payment inquiry
  const { data: payInquiry } = useQuery({
    queryKey: ["debit-pay-pun", pun],
    queryFn: () => paymentService.debitPayByPun(pun),
    enabled: !!pun && isSuccess,
    staleTime: 0,
  });

  const { data: paymentInquiry } = useQuery({
    queryKey: ["debit-payment-pun", pun],
    queryFn: () => paymentService.debitPaymentByPun(pun),
    enabled: !!pun && isSuccess && !payInquiry?.length,
    staleTime: 0,
  });

  // Get order by ID
  const { data: orderData } = useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      // TODO: Implement getOrderById in orderService
      // For now, return null
      return null;
    },
    enabled: !!orderId,
    staleTime: 0,
  });

  // Process payment token
  useEffect(() => {
    if (payInquiry && payInquiry.length > 0) {
      setPaymentTokenFromInquiry(payInquiry[0]);
    } else if (paymentInquiry && paymentInquiry.length > 0) {
      setPaymentTokenFromInquiry(paymentInquiry[0]);
    }
  }, [payInquiry, paymentInquiry]);

  // Process order
  useEffect(() => {
    if (orderData) {
      setOrder(orderData);
    }
  }, [orderData]);

  const setPaymentTokenFromInquiry = (inquiry: any) => {
    let message: string = inquiry.originalStatusMessage || inquiry.statusMessage || "";
    if (message.includes("success")) {
      message = "APPROVED";
    } else {
      message = "DISAPPROVED";
    }

    const token = {
      id: inquiry.originalConfirmationID || inquiry.confirmationID,
      card: {
        id: inquiry.approvalCode,
        name: inquiry.cardHolderName,
      },
      paymentStatus: message,
    };

    setPaymentToken(token);
  };

  // Update order with payment
  const { data: updatedOrder, isLoading: isUpdating } = useQuery({
    queryKey: ["update-order", orderId, paymentToken?.id],
    queryFn: async () => {
      if (!order || !paymentToken) return null;

      // Update order with payment token
      const updated = await paymentService.updateOrderWithPayment(order.id, paymentToken);

      // Add order history
      const historyModel = {
        server0_user_id: user?.id || order.server0_user_id,
        server1_c_order_id: order.id,
        server1_order_status_id: 2, // Confirmed
        server1_payment_status_id: 2, // Paid
        message: "",
        response: "",
        hasResponded: false,
        viewed: false,
      };

      await paymentService.addOrderHistory(historyModel);

      // Set payment order details
      const details = cartItems.map((item) => ({
        name: item.good?.langForms?.[1]?.title || item.name,
        price: item.price,
        brandName: item.brandName,
      }));

      paymentService.setOrderDetails(
        order.id,
        order.orderNo,
        order.nb_items,
        order.totalWItax,
        user?.firstname || user?.first_name || "",
        user?.lastname || user?.last_name || "",
        user?.phone || "",
        user?.country || "",
        order.shipping_fees || 0,
        details
      );

      // Clear cart
      cartService.clearCart();
      paymentService.resetOrderDetails();
      clearCart();

      return updated;
    },
    enabled: !!order && !!paymentToken && isSuccess,
    staleTime: 0,
  });

  // Restock order on failure
  const { data: restockedOrder } = useQuery({
    queryKey: ["restock-order", orderId],
    queryFn: async () => {
      if (!order) return null;

      // TODO: Implement restock logic
      // For now, just return the order
      return order;
    },
    enabled: !!order && !isSuccess,
    staleTime: 0,
  });

  // Navigate after update
  useEffect(() => {
    if (updatedOrder && isSuccess) {
      router.push(`/luxury/my/orders/${order.id}`);
    } else if (restockedOrder && !isSuccess) {
      // Set cart items and address for retry
      cartService.setSelectedAddress(restockedOrder.address);
      router.push("/luxury/shop/settle");
    }
  }, [updatedOrder, restockedOrder, isSuccess, order, router]);

  if (isUpdating || !order) {
    return (
      <div className={styles.container}>
        <Loader />
        <p className={styles.message}>
          {isSuccess ? "Processing your payment..." : "Restocking your order..."}
        </p>
      </div>
    );
  }

  return null;
}

