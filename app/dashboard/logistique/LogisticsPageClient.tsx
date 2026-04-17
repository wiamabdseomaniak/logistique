"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import { getDashboardStats, getContracts, getDeliverables, getPayments } from "@/app/actions";

interface ContractType {
  id: string;
  title: string;
  status: string;
  amount: number;
  start_date: string;
  end_date: string;
  sponsor?: { name: string };
  club?: { name: string };
}

interface DeliverableType {
  id: string;
  contract_id: string;
  type: string;
  title: string;
  status: string;
  due_date: string;
  contract?: { title: string };
}

interface PaymentType {
  id: string;
  status: string;
  amount: number;
}

export default function LogisticsPageClient() {
  const [stats, setStats] = useState({ activeContracts: 0, totalSponsors: 0, totalRevenue: 0, deliverableCompletionRate: 0 });
  const [contracts, setContracts] = useState<ContractType[]>([]);
  const [deliverables, setDeliverables] = useState<DeliverableType[]>([]);
  const [payments, setPayments] = useState<PaymentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, contractsData, deliverablesData, paymentsData] = await Promise.all([
          getDashboardStats(),
          getContracts(10),
          getDeliverables(),
          getPayments(),
        ]);
        setStats(statsData);
        setContracts(contractsData as ContractType[]);
        setDeliverables(deliverablesData as DeliverableType[]);
        setPayments(paymentsData as PaymentType[]);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const pendingPayments = payments.filter((p) => p.status === "pending").length;
  const overdueDeliverables = deliverables.filter((d) => d.status !== "completed" && new Date(d.due_date) < new Date()).length;

  const deliverablesByContract = deliverables.reduce<Record<string, { total: number; completed: number }>>((acc, d) => {
    const key = d.contract_id;
    if (!acc[key]) acc[key] = { total: 0, completed: 0 };
    acc[key].total++;
    if (d.status === "completed") acc[key].completed++;
    return acc;
  }, {});

  const paid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount), 0);
  const pending = payments.filter((p) => p.status === "pending").reduce((sum, p) => sum + Number(p.amount), 0);
  const overdue = payments.filter((p) => p.status === "overdue").reduce((sum, p) => sum + Number(p.amount), 0);

  const columns = [
    {
      key: "title",
      label: "Contract",
      render: (_: unknown, item: Record<string, unknown>) => {
        const sponsor = item.sponsor as { name?: string } | undefined;
        const club = item.club as { name?: string } | undefined;
        return (
          <div>
            <p className="font-medium text-gray-900">{String(item.title)}</p>
            <p className="text-sm text-gray-500">{sponsor?.name} × {club?.name}</p>
          </div>
        );
      },
    },
    { key: "amount", label: "Amount", render: (value: unknown) => <span className="font-semibold">{formatCurrency(Number(value))}</span> },
    { key: "start_date", label: "Start Date", render: (value: unknown) => formatDate(String(value)) },
    { key: "end_date", label: "End Date", render: (value: unknown) => formatDate(String(value)) },
    { key: "status", label: "Status", render: (value: unknown) => <StatusBadge status={String(value)} /> },
  ];

  if (isLoading) {
    return (
      <div>
        <Header title="Logistics Dashboard" subtitle="Loading..." />
        <div className="p-8">
          <div className="bg-white rounded-xl p-12 text-center">Loading data...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Logistics Dashboard" subtitle="Manage sponsorship operations, deliverables, and payments" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard title="Active Contracts" value={stats.activeContracts} icon="📝" color="blue" />
          <StatCard title="Total Sponsors" value={stats.totalSponsors} icon="🤝" color="green" />
          <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon="💰" color="purple" />
          <StatCard title="Pending Payments" value={pendingPayments} icon="⏳" color="orange" />
          <StatCard title="Overdue Tasks" value={overdueDeliverables} icon="⚠️" color="red" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Deliverables Overview</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Completion Rate</span>
                  <span className="text-2xl font-bold text-blue-600">{stats.deliverableCompletionRate}%</span>
                </div>
                <ProgressBar progress={stats.deliverableCompletionRate} showLabel={false} size="lg" color="blue" />
              </div>
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <DeliverableStat label="Social Media" count={deliverables.filter((d) => d.type === "social_media").length} icon="📱" />
                  <DeliverableStat label="Logo Placement" count={deliverables.filter((d) => d.type === "logo_placement").length} icon="🎨" />
                  <DeliverableStat label="Events" count={deliverables.filter((d) => d.type === "event").length} icon="🎪" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Summary</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="space-y-4">
                <PaymentRow label="Paid" amount={paid} color="text-green-600" bgColor="bg-green-50" />
                <PaymentRow label="Pending" amount={pending} color="text-yellow-600" bgColor="bg-yellow-50" />
                <PaymentRow label="Overdue" amount={overdue} color="text-red-600" bgColor="bg-red-50" />
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-gray-900">{formatCurrency(paid + pending + overdue)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Contract Progress</h2>
            <div className="space-y-4">
              {contracts.slice(0, 5).map((contract) => {
                const progress = deliverablesByContract[contract.id] || { total: 0, completed: 0 };
                const percentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
                return (
                  <div key={contract.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{contract.title}</h3>
                        <p className="text-sm text-gray-500">{contract.sponsor?.name} • {contract.club?.name}</p>
                      </div>
                      <StatusBadge status={contract.status} size="sm" />
                    </div>
                    <ProgressBar progress={percentage} size="sm" />
                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                      <span>{progress.completed} of {progress.total} completed</span>
                      <span>{formatDate(contract.end_date)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Deliverables</h2>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="divide-y divide-gray-100">
                {deliverables.filter((d) => d.status !== "completed").slice(0, 5).map((deliverable) => (
                  <div key={deliverable.id} className="p-4 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${new Date(deliverable.due_date) < new Date() ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                      <span>{deliverable.type === "social_media" ? "📱" : deliverable.type === "logo_placement" ? "🎨" : deliverable.type === "event" ? "🎪" : "📋"}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{deliverable.title}</h4>
                      <p className="text-sm text-gray-500">{deliverable.contract?.title}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={deliverable.status} size="sm" />
                      <p className="text-xs text-gray-500 mt-1">Due {formatDate(deliverable.due_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Contracts</h2>
          <DataTable columns={columns} data={contracts as unknown as Record<string, unknown>[]} emptyMessage="No contracts found" />
        </div>
      </div>
    </div>
  );
}

function DeliverableStat({ label, count, icon }: { label: string; count: number; icon: string }) {
  return (
    <div className="text-center">
      <span className="text-2xl">{icon}</span>
      <p className="text-2xl font-bold text-gray-900 mt-2">{count}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

function PaymentRow({ label, amount, color, bgColor }: { label: string; amount: number; color: string; bgColor: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`px-2 py-1 rounded text-sm font-medium ${bgColor} ${color}`}>{label}</span>
      <span className="font-medium text-gray-900">{formatCurrencyLocal(amount)}</span>
    </div>
  );
}

function formatCurrencyLocal(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}
