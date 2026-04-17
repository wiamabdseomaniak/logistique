"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getPayments } from "@/app/actions";
import CreatePaymentButton from "./CreatePaymentButton";
import PaymentActions from "./PaymentActions";

export default function PaymentsPageClient() {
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

  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPending = payments.filter((p) => p.status === "pending").reduce((sum, p) => sum + Number(p.amount), 0);
  const totalOverdue = payments.filter((p) => p.status === "overdue").reduce((sum, p) => sum + Number(p.amount), 0);

  const columns = [
    {
      key: "sponsor",
      label: "Sponsor",
      render: (_: unknown, item: Record<string, unknown>) => {
        const sponsor = item.sponsor as { name?: string } | undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-semibold">{sponsor?.name?.charAt(0) || "S"}</div>
            <p className="font-medium text-gray-900">{sponsor?.name || "N/A"}</p>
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
    { key: "amount", label: "Amount", render: (value: unknown) => <span className="font-semibold text-gray-900">{formatCurrency(Number(value))}</span> },
    { key: "currency", label: "Currency", render: (value: unknown) => <span className="px-2 py-1 bg-gray-100 rounded text-sm font-medium">{String(value)}</span> },
    { key: "status", label: "Status", render: (value: unknown) => <StatusBadge status={String(value)} /> },
    {
      key: "due_date",
      label: "Due Date",
      render: (value: unknown, item: Record<string, unknown>) => {
        const status = String(item.status || "");
        const isOverdue = status !== "paid" && new Date(String(value)) < new Date();
        return <span className={isOverdue ? "text-red-600 font-medium" : ""}>{formatDate(String(value))}{isOverdue && " (Overdue)"}</span>;
      },
    },
    {
      key: "paid_at",
      label: "Paid Date",
      render: (value: unknown) => value ? <span className="text-green-600">{formatDate(String(value))}</span> : <span className="text-gray-400">Not paid</span>,
    },
    {
      key: "id",
      label: "Actions",
      render: (value: unknown, item: Record<string, unknown>) => <PaymentActions paymentId={String(value)} currentStatus={String(item.status || "")} />,
    },
  ];

  return (
    <div>
      <Header title="Payments Tracking" subtitle="Monitor sponsorship payment status and history" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <StatCard title="Total Payments" value={payments.length} icon="💳" color="blue" />
          <StatCard title="Total Paid" value={formatCurrency(totalPaid)} icon="✅" color="green" />
          <StatCard title="Pending" value={formatCurrency(totalPending)} icon="⏳" color="yellow" />
          <StatCard title="Overdue" value={formatCurrency(totalOverdue)} icon="⚠️" color="red" />
          <StatCard title="Pending Count" value={payments.filter((p) => p.status === "pending").length} icon="📋" color="purple" />
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <OverviewCard title="Paid" amount={totalPaid} percentage={totalPaid + totalPending + totalOverdue > 0 ? Math.round((totalPaid / (totalPaid + totalPending + totalOverdue)) * 100) : 0} color="bg-green-500" />
            <OverviewCard title="Pending" amount={totalPending} percentage={totalPaid + totalPending + totalOverdue > 0 ? Math.round((totalPending / (totalPaid + totalPending + totalOverdue)) * 100) : 0} color="bg-yellow-500" />
            <OverviewCard title="Overdue" amount={totalOverdue} percentage={totalPaid + totalPending + totalOverdue > 0 ? Math.round((totalOverdue / (totalPaid + totalPending + totalOverdue)) * 100) : 0} color="bg-red-500" />
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">All Payments</h2>
            <p className="text-sm text-gray-500">Track payment status and update payment records</p>
          </div>
          <CreatePaymentButton />
        </div>
        {isLoading ? <div className="bg-white rounded-xl p-12 text-center">Loading...</div> : <DataTable columns={columns} data={payments} emptyMessage="No payments found" />}
      </div>
    </div>
  );
}

function OverviewCard({ title, amount, percentage, color }: { title: string; amount: number; percentage: number; color: string }) {
  const formatCurrency = (amt: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amt);
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        <span className="text-2xl font-bold text-gray-900">{percentage}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full mb-2">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${percentage}%` }} />
      </div>
      <p className="text-lg font-semibold text-gray-900">{formatCurrency(amount)}</p>
    </div>
  );
}
