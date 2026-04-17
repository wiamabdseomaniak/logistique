"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getPayments } from "@/app/actions";
import CreatePaymentButton from "./CreatePaymentButton";
import PaymentActions from "./PaymentActions";

export default function PaymentsTable() {
  const [payments, setPayments] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getPayments();
        setPayments(data as Record<string, unknown>[]);
      } catch (error) {
        console.error("Failed to fetch payments:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const columns = [
    {
      key: "sponsor",
      label: "Sponsor",
      render: (_: unknown, item: Record<string, unknown>) => {
        const sponsor = item.sponsor as { name?: string } | undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-semibold">
              {sponsor?.name?.charAt(0) || "S"}
            </div>
            <div>
              <p className="font-medium text-gray-900">{sponsor?.name || "N/A"}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "contract",
      label: "Contract",
      render: (_: unknown, item: Record<string, unknown>) => {
        const contract = item.contract as { title?: string } | undefined;
        return <p className="text-gray-900">{contract?.title || "Unknown"}</p>;
      },
    },
    {
      key: "amount",
      label: "Amount",
      render: (value: unknown) => (
        <span className="font-semibold text-gray-900">
          {formatCurrency(Number(value))}
        </span>
      ),
    },
    {
      key: "currency",
      label: "Currency",
      render: (value: unknown) => (
        <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">
          {String(value)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (value: unknown) => <StatusBadge status={String(value)} />,
    },
    {
      key: "due_date",
      label: "Due Date",
      render: (value: unknown, item: Record<string, unknown>) => {
        const status = String(item.status || "");
        const isOverdue = status !== "paid" && new Date(String(value)) < new Date();
        return (
          <span className={isOverdue ? "text-red-600 font-medium" : ""}>
            {formatDate(String(value))}
            {isOverdue && " (Overdue)"}
          </span>
        );
      },
    },
    {
      key: "paid_at",
      label: "Paid Date",
      render: (value: unknown) =>
        value ? (
          <span className="text-green-600">{formatDate(String(value))}</span>
        ) : (
          <span className="text-gray-400">Not paid</span>
        ),
    },
    {
      key: "id",
      label: "Actions",
      render: (value: unknown, item: Record<string, unknown>) => (
        <PaymentActions
          paymentId={String(value)}
          currentStatus={String(item.status || "")}
        />
      ),
    },
  ];

  if (isLoading) {
    return <div className="bg-white rounded-xl p-12 text-center">Loading...</div>;
  }

  return (
    <DataTable
      columns={columns}
      data={payments}
      emptyMessage="No payments found. Create payment records for your contracts."
    />
  );
}
