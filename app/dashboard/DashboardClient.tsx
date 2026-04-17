"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getDashboardStats, getRecentRequests } from "@/app/actions";

export default function DashboardPage() {
  return <DashboardContent />;
}

function DashboardContent() {
  const [stats, setStats] = useState({ activeContracts: 0, totalSponsors: 0, totalRevenue: 0, deliverableCompletionRate: 0 });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    getDashboardStats().then(setStats).finally(() => setIsLoadingStats(false));
  }, []);

  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

  return (
    <div>
      <Header title="Dashboard Overview" subtitle="Welcome back! Here's your sponsorship overview." />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Active Contracts" value={isLoadingStats ? "..." : stats.activeContracts} change="+12%" changeType="positive" icon="📝" color="blue" />
          <StatCard title="Total Sponsors" value={isLoadingStats ? "..." : stats.totalSponsors} change="+5%" changeType="positive" icon="🤝" color="green" />
          <StatCard title="Total Revenue" value={isLoadingStats ? "..." : formatCurrency(stats.totalRevenue)} change="+23%" changeType="positive" icon="💰" color="purple" />
          <StatCard title="Deliverables Completion" value={isLoadingStats ? "..." : `${stats.deliverableCompletionRate}%`} change="+8%" changeType="positive" icon="✅" color="orange" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <DashboardTable />
          <QuickActions />
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Performance Metrics</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <PerformanceCard title="Contract Value" subtitle="Average contract amount" value={isLoadingStats ? "..." : formatCurrency(stats.totalRevenue / Math.max(stats.activeContracts, 1))} trend="up" />
            <PerformanceCard title="Sponsorship Rate" subtitle="Active sponsors per club" value={isLoadingStats ? "..." : (stats.totalSponsors / Math.max(stats.activeContracts, 1)).toFixed(1)} trend="up" />
            <PerformanceCard title="Success Rate" subtitle="Accepted requests" value="78%" trend="up" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardTable() {
  const [requests, setRequests] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getRecentRequests(5).then(setRequests).finally(() => setIsLoading(false));
  }, []);

  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const columns = [
    { key: "club", label: "Club", render: (_: unknown, item: Record<string, unknown>) => (item.club as { name?: string } | undefined)?.name || "N/A" },
    { key: "sponsor", label: "Sponsor", render: (_: unknown, item: Record<string, unknown>) => (item.sponsor as { name?: string } | undefined)?.name || "N/A" },
    { key: "status", label: "Status", render: (value: unknown) => <StatusBadge status={String(value)} /> },
    { key: "created_at", label: "Date", render: (value: unknown) => formatDate(String(value)) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Recent Requests</h2>
        <a href="/dashboard/requests" className="text-blue-600 hover:text-blue-700 font-medium text-sm">View All →</a>
      </div>
      {isLoading ? <div className="bg-white rounded-xl p-12 text-center">Loading...</div> : <DataTable columns={columns} data={requests} emptyMessage="No recent requests" />}
    </div>
  );
}

function QuickActions() {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600 hover:bg-blue-100",
    green: "bg-green-50 text-green-600 hover:bg-green-100",
    purple: "bg-purple-50 text-purple-600 hover:bg-purple-100",
    orange: "bg-orange-50 text-orange-600 hover:bg-orange-100",
  };

  const actions = [
    { title: "New Request", description: "Create a new sponsorship request", icon: "📋", href: "/dashboard/requests", color: "blue" as const },
    { title: "Add Contract", description: "Create a new sponsorship contract", icon: "📝", href: "/dashboard/contracts", color: "green" as const },
    { title: "Track Deliverables", description: "Monitor deliverable progress", icon: "✅", href: "/dashboard/deliverables", color: "purple" as const },
    { title: "View Payments", description: "Check payment status", icon: "💰", href: "/dashboard/payments", color: "orange" as const },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action) => (
            <a key={action.title} href={action.href} className={`p-4 rounded-lg ${colorClasses[action.color]} transition-colors`}>
              <span className="text-2xl mb-2 block">{action.icon}</span>
              <h3 className="font-semibold text-gray-900 mb-1">{action.title}</h3>
              <p className="text-sm text-gray-600">{action.description}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function PerformanceCard({ title, subtitle, value, trend }: { title: string; subtitle: string; value: string; trend: "up" | "down" }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{trend === "up" ? "📈" : "📉"}</span>
        <span className={`text-sm font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}>{trend === "up" ? "+" : "-"}5%</span>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
    </div>
  );
}
