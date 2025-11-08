/**
 * Credit Payment Page
 * Handles Simplify credit card payment
 */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SimplifyPayment } from "@/components/payment/SimplifyPayment";
import { Loader } from "@/components/common/Loader";
import styles from "./styles.module.scss";

export default function CreditPaymentPage() {
  const params = useParams();
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  useEffect(() => {
    const data = params.data as string;

    if (data) {
      try {
        // Decode the Base64 string and parse the JSON
        const decoded = JSON.parse(atob(data));
        setPaymentData(decoded);
        setIsLoaded(true);
      } catch (error) {
        console.error("Error decoding payment data", error);
        router.push("/app-payment/fail");
      }
    }
  }, [params.data, router]);

  if (!isLoaded || !paymentData) {
    return <Loader />;
  }

  return (
    <div className={styles.pageContainer}>
      <SimplifyPayment
        amount={paymentData.amount}
        description={paymentData.description}
        paymentTitle={paymentData.paymentTitle || "Chic & Shop Qatar Customer Order"}
        reference={paymentData.reference}
        inApp={paymentData.inApp || false}
        scKey={paymentData.scKey}
      />
    </div>
  );
}

