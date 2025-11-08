/**
 * Simplify Payment Component
 * Handles Simplify payment form integration
 * Replaces Angular SimplifyComponent
 */
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { paymentService } from "@/lib/services/paymentService";
import { useUIStore } from "@/store/uiStore";
import { Loader } from "@/components/common/Loader";
import styles from "./SimplifyPayment.module.scss";

interface SimplifyPaymentProps {
  description: string;
  reference: string;
  amount: number;
  paymentTitle: string;
  inApp: boolean;
  scKey: string;
}

export function SimplifyPayment({
  description,
  reference,
  amount,
  paymentTitle,
  inApp,
  scKey,
}: SimplifyPaymentProps) {
  const router = useRouter();
  const { showAlert } = useUIStore.getState();
  const [loading, setLoading] = useState(true);
  const [simplifyCommerce, setSimplifyCommerce] = useState<any>(null);
  const [paid, setPaid] = useState(false);
  const [paidToken, setPaidToken] = useState<any>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadCountRef = useRef(0);
  const paymentUrl = process.env.NEXT_PUBLIC_CREDIT_PAY_URL || "";

  useEffect(() => {
    // Initialize Simplify Commerce when script loads
    if (typeof window !== "undefined" && (window as any).SimplifyCommerce) {
      const simplify = (window as any).SimplifyCommerce;
      setSimplifyCommerce(simplify);
      initGateway(simplify);
    }
  }, []);

  const initGateway = (simplify: any) => {
    if (!simplify) return;

    simplify.hostedPayments(async (response: any) => {
      const responded = await response;
      if (responded) {
        const resp = response.data;
        if (resp && resp.paymentStatus === "APPROVED") {
          handleSuccess(resp);
        } else if (resp && resp.paymentStatus === "DECLINED") {
          handleFailure();
        }
      }
    });

    setLoading(false);
  };

  const handleSuccess = (resp: any) => {
    setPaid(true);
    setPaidToken(resp);

    if (!inApp) {
      // For web, redirect to success page with payment token
      setTimeout(() => {
        router.push(
          `/app-payment/success/${resp.id}/${resp.card.id}/${resp.card.name}/${resp.paymentStatus}`
        );
      }, 2000);
    } else {
      // For in-app, redirect to success URL
      setTimeout(() => {
        window.location.href = `${paymentUrl}/success/${resp.id}/${resp.card.id}/${resp.card.name}/${resp.paymentStatus}`;
      }, 2000);
    }
  };

  const handleFailure = () => {
    setPaid(false);

    if (!inApp) {
      setTimeout(() => {
        router.push("/app-payment/fail");
      }, 2000);
    } else {
      setTimeout(() => {
        window.location.href = `${paymentUrl}/fail`;
      }, 2000);
    }
  };

  const handleIframeLoad = () => {
    loadCountRef.current++;
    if (loadCountRef.current > 1) {
      setLoading(false);
      loadCountRef.current = 0;
    }
  };

  const handleScriptLoad = () => {
    if (typeof window !== "undefined" && (window as any).SimplifyCommerce) {
      const simplify = (window as any).SimplifyCommerce;
      setSimplifyCommerce(simplify);
      initGateway(simplify);
    }
  };

  return (
    <>
      <Script
        src="https://www.simplify.com/commerce/simplify.pay.js"
        onLoad={handleScriptLoad}
        strategy="lazyOnload"
      />
      <div className={styles.paymentContainer}>
        <div className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.headerCol}>
              <h3 className={inApp ? styles.centered : ""}>Order Payment</h3>
            </div>
            {!inApp && (
              <div className={styles.logosCol}>
                <button onClick={() => router.push("/app-payment/fail")} className={styles.closeBtn}>
                  <span>×</span>
                </button>
              </div>
            )}
          </div>
          <div className={styles.warningRow}>
            <div className={styles.warn}>
              <p>
                <span className={styles.icon}>⚠️</span>
                <span>
                  Please keep this screen open. Your order will only be placed after your bank
                  verification is confirmed.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          {loading ? (
            <Loader />
          ) : (
            <div className={styles.payContainer}>
              <iframe
                ref={iframeRef}
                name="my-hosted-form"
                className={styles.payFrame}
                allowFullScreen
                data-sc-key={scKey}
                data-amount={amount}
                data-name={paymentTitle}
                data-reference={reference}
                data-description={description}
                data-color="#000"
                onLoad={handleIframeLoad}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

