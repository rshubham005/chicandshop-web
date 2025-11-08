/**
 * Debit Payment Page
 * Handles NAPS/QNB debit card payment
 */
"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { paymentService } from "@/lib/services/paymentService";
import { useAuthStore } from "@/store/authStore";
import { Loader } from "@/components/common/Loader";
import styles from "./styles.module.scss";

export default function DebitPaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setUser } = useAuthStore.getState();
  const [submitForm, setSubmitForm] = useState(false);
  const [qpayData, setQpayData] = useState<any>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const redirectURL = process.env.NEXT_PUBLIC_DEBIT_PG_URL || "";

  const pun = searchParams.get("pun");

  // Get order token
  const { data: orderToken, isLoading: isLoadingToken } = useQuery({
    queryKey: ["order-token", pun],
    queryFn: async () => {
      if (!pun) return null;

      // Encode PUN
      const key = process.env.NEXT_PUBLIC_URL_DECODER || "";
      const encodedPun = paymentService.encodePUN(pun, key);

      // Get order token
      const token = await paymentService.getOrderToken(encodedPun);
      return token;
    },
    enabled: !!pun,
    staleTime: 5 * 60 * 1000,
  });

  // Submit QPay form
  const { data: qpayFormData, isLoading: isLoadingForm } = useQuery({
    queryKey: ["qpay-form", pun],
    queryFn: async () => {
      if (!pun) return null;

      const formData = await paymentService.qpayForm({
        pun,
        description: searchParams.get("description") || "",
        amount: searchParams.get("amount") || "",
        quantity: searchParams.get("quantity") || "",
      });

      return formData;
    },
    enabled: !!orderToken && !!pun,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (orderToken && orderToken.user) {
      // Set user in auth store
      setUser(orderToken.user);
    }
  }, [orderToken, setUser]);

  useEffect(() => {
    if (qpayFormData) {
      setQpayData(qpayFormData);
      setSubmitForm(true);

      // Auto-submit form after a short delay
      setTimeout(() => {
        if (formRef.current) {
          formRef.current.submit();
        }
      }, 500);
    }
  }, [qpayFormData]);

  if (isLoadingToken || isLoadingForm || !submitForm || !qpayData) {
    return (
      <div className={styles.container}>
        <Loader />
        <p className={styles.message}>
          Please wait, you will soon be redirected to QPAY payment gateway...
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <form
        ref={formRef}
        action={redirectURL}
        method="POST"
        name="qpayForm"
        className={styles.form}
      >
        <input type="hidden" name="Action" value={qpayData.Action || ""} />
        <input type="hidden" name="Amount" value={qpayData.Amount || ""} />
        <input type="hidden" name="BankID" value={qpayData.BankID || ""} />
        <input type="hidden" name="CurrencyCode" value={qpayData.CurrencyCode || ""} />
        <input type="hidden" name="ExtraFields_f14" value={qpayData.ExtraFields_f14 || ""} />
        <input type="hidden" name="Lang" value={qpayData.Lang || ""} />
        <input type="hidden" name="MerchantID" value={qpayData.MerchantID || ""} />
        <input
          type="hidden"
          name="MerchantModuleSessionID"
          value={qpayData.MerchantModuleSessionID || ""}
        />
        <input type="hidden" name="PUN" value={qpayData.PUN || ""} />
        <input
          type="hidden"
          name="PaymentDescription"
          value={qpayData.PaymentDescription || ""}
        />
        <input type="hidden" name="Quantity" value={qpayData.Quantity || ""} />
        <input type="hidden" name="SecureHash" value={qpayData.SecureHash || ""} />
        <input
          type="hidden"
          name="TransactionRequestDate"
          value={qpayData.TransactionRequestDate || ""}
        />
        <input
          type="image"
          value=""
          src=""
          alt="Submit"
          onError={(e) => {
            // Auto-submit on image error (image doesn't exist, triggers submit)
            if (formRef.current) {
              formRef.current.submit();
            }
          }}
          style={{ display: "none" }}
        />
      </form>
    </div>
  );
}

