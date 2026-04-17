"use client";

import { useState } from "react";
import { updatePaymentStatus } from "@/app/actions";

interface PaymentActionsProps {
  paymentId: string;
  currentStatus: string;
}

export default function PaymentActions({ paymentId, currentStatus }: PaymentActionsProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleMarkPaid = async () => {
    if (!confirm("Mark this payment as paid?")) return;
    
    setIsLoading(true);
    try {
      await updatePaymentStatus(paymentId, "paid");
      window.location.reload();
    } catch (error) {
      console.error("Failed to update payment:", error);
      alert("Failed to update payment. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (currentStatus === "paid") {
    return (
      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
        ✓ Paid
      </span>
    );
  }

  return (
    <button
      onClick={handleMarkPaid}
      disabled={isLoading}
      className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {isLoading ? "..." : "Mark Paid"}
    </button>
  );
}
