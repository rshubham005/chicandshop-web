/**
 * Order Check Page
 * Verifies payment and updates order status
 */
"use client";

import { useSearchParams } from "next/navigation";
import { OrderCheck } from "@/components/order/OrderCheck";

export default function OrderCheckPage() {
  const searchParams = useSearchParams();
  const message = searchParams.get("message") || "";
  const pun = searchParams.get("pun") || "";

  if (!message || !pun) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>Invalid payment parameters</p>
      </div>
    );
  }

  return <OrderCheck message={message} pun={pun} />;
}

