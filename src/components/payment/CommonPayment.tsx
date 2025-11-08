/**
 * Common Payment Component
 * Handles payment method selection and payment initiation
 * Replaces Angular CommonPaymentComponent
 */
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { usePlatform } from "@/lib/hooks/usePlatform";
import { paymentService } from "@/lib/services/paymentService";
import { settingsService } from "@/lib/services/settingsService";
import { useUIStore } from "@/store/uiStore";
import styles from "./styles.module.scss";

export const PAY_TYPE = {
  CREDIT: "Credit Card",
  DEBIT: "Debit Card",
} as const;

export type PayType = typeof PAY_TYPE[keyof typeof PAY_TYPE];

interface CommonPaymentProps {
  user: any;
  isApp?: boolean;
  bagList: any[];
  deviceWidth?: number;
  selectedCoupon?: any;
  onPaymentOpen?: (order: any) => void;
  onPayTypeSelect?: (payType: string) => void;
  onRefreshData?: () => void;
}

export function CommonPayment({
  user,
  isApp = false,
  bagList,
  deviceWidth,
  selectedCoupon,
  onPaymentOpen,
  onPayTypeSelect,
  onRefreshData,
}: CommonPaymentProps) {
  const router = useRouter();
  const { showAlert } = useUIStore.getState();
  const { width: platformWidth } = usePlatform();
  const [payType, setPayType] = useState<PayType>(PAY_TYPE.DEBIT);

  const deviceWidthValue = deviceWidth || platformWidth;

  // Fetch app info for Simplify key
  const { data: appInfo } = useQuery({
    queryKey: ["app-info"],
    queryFn: () => settingsService.getAppInfo(),
    enabled: payType === PAY_TYPE.CREDIT,
    staleTime: 30 * 60 * 1000,
  });

  const handlePaymentTypeChange = (type: PayType) => {
    setPayType(type);
    onPayTypeSelect?.(type);
  };

  const handleCreditPayment = useCallback(
    async (order: any) => {
      try {
        if (!appInfo || !appInfo.simplify) {
          showAlert("Payment gateway not configured");
          return;
        }

        const scKey = appInfo.simplify;
        const creditParams = paymentService.getCreditParams(order, scKey, false);

        // Encode the data
        const encodedData = btoa(JSON.stringify(creditParams));

        // Navigate to credit payment page
        router.push(`/app-payment/credit-pay/${encodedData}`);
      } catch (error: any) {
        console.error("Credit payment error:", error);
        showAlert("Failed to initiate credit payment");
      }
    },
    [appInfo, router, showAlert]
  );

  const handleDebitPayment = useCallback(
    async (order: any) => {
      try {
        const pun = paymentService.generatePUN(order.orderNo, order.id);

        // Create order token
        const tokenData = {
          pun,
          fromApp: false,
          ...user,
        };

        await paymentService.createOrderToken(tokenData);

        // Get debit payment URL
        const debitPayUrl = paymentService.getDebitPayUrl(
          order,
          process.env.NEXT_PUBLIC_DEBIT_PAY_URL || ""
        );

        // Extract query params
        const url = new URL(debitPayUrl);
        const queryParams = url.searchParams.toString();

        // Navigate to debit payment page
        router.push(`/app-payment/debit-pay?${queryParams}`);
      } catch (error: any) {
        console.error("Debit payment error:", error);
        showAlert("Failed to initiate debit payment");
      }
    },
    [user, router, showAlert]
  );

  const handleIABPayment = useCallback(
    async (order: any, type: PayType) => {
      // TODO: Implement Capacitor InAppBrowser payment flow
      // This would be used in the mobile app
      console.log("IAB payment not implemented yet", { order, type });
    },
    []
  );

  const handleOpenPayment = useCallback(
    async (order: any) => {
      if (!order) {
        showAlert("Order not found");
        return;
      }

      if (isApp) {
        // TODO: Handle in-app payment (Capacitor InAppBrowser)
        await handleIABPayment(order, payType);
      } else {
        if (payType === PAY_TYPE.CREDIT) {
          await handleCreditPayment(order);
        } else {
          await handleDebitPayment(order);
        }
      }
    },
    [isApp, payType, showAlert, handleCreditPayment, handleDebitPayment, handleIABPayment]
  );


  // Expose payment handler to parent via callback
  useEffect(() => {
    // Store handler for parent to call
    (window as any).__openPayment = handleOpenPayment;
    return () => {
      delete (window as any).__openPayment;
    };
  }, [handleOpenPayment]);

  return (
    <div className={styles.paymentTypes}>
      <div className={styles.radioGroup}>
        <div className={styles.listHeader}>
          <label>Select payment method</label>
        </div>
        <label className={styles.paymentOption}>
          <input
            type="radio"
            name="payment"
            value={PAY_TYPE.DEBIT}
            checked={payType === PAY_TYPE.DEBIT}
            onChange={() => handlePaymentTypeChange(PAY_TYPE.DEBIT)}
          />
          <span className={`${styles.cardIcon} ${styles.visa}`}></span>
          <div className={styles.paymentInfo}>
            <span className={styles.paymentLabel}>{PAY_TYPE.DEBIT}</span>
            <p className={styles.payTypeDesc}>
              Pay using a debit card issued in Qatar, to securely complete your payment through the
              QPay payment gateway.
            </p>
          </div>
        </label>
        <label className={styles.paymentOption}>
          <input
            type="radio"
            name="payment"
            value={PAY_TYPE.CREDIT}
            checked={payType === PAY_TYPE.CREDIT}
            onChange={() => handlePaymentTypeChange(PAY_TYPE.CREDIT)}
          />
          <span className={`${styles.cardIcon} ${styles.mastercard}`}></span>
          <div className={styles.paymentInfo}>
            <span className={styles.paymentLabel}>{PAY_TYPE.CREDIT}</span>
            <p className={styles.payTypeDesc}>
              We accept all credit cards supported by Simplify. E.g - Visa, Mastercard etc...
            </p>
          </div>
        </label>
      </div>
    </div>
  );
}

