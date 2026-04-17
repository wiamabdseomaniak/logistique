"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getContracts } from "@/app/actions";
import CreateContractButton from "./CreateContractButton";

export default function ContractsPageClient() {
  const [contracts, setContracts] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getContracts();
        setContracts(data as Record<string, unknown>[]);
      } catch (error) {
        console.error("Failed to fetch contracts:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const activeContracts = contracts.filter((c) => c.status === "active");
  const totalValue = contracts.reduce((sum, c) => sum + Number(c.amount), 0);
  const avgContractValue = contracts.length > 0 ? totalValue / contracts.length : 0;

  const columns = [
    {
      key: "title",
      label: "Contract",
      render: (value: unknown, item: Record<string, unknown>) => (
        <div>
          <p className="font-medium text-gray-900">{String(value)}</p>
          <p className="text-sm text-gray-500">ID: {String(item.id).slice(0, 8)}...</p>
        </div>
      ),
    },
    {
      key: "sponsor",
      label: "Sponsor",
      render: (_: unknown, item: Record<string, unknown>) => {
        const sponsor = item.sponsor as { name?: string; industry?: string } | undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-semibold">{sponsor?.name?.charAt(0) || "S"}</div>
            <div>
              <p className="font-medium text-gray-900">{sponsor?.name || "N/A"}</p>
              <p className="text-sm text-gray-500">{sponsor?.industry || ""}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "club",
      label: "Club",
      render: (_: unknown, item: Record<string, unknown>) => {
        const club = item.club as { name?: string; sport?: string } | undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">{club?.name?.charAt(0) || "C"}</div>
            <div>
              <p className="font-medium text-gray-900">{club?.name || "N/A"}</p>
              <p className="text-sm text-gray-500">{club?.sport || ""}</p>
            </div>
          </div>
        );
      },
    },
    { key: "amount", label: "Amount", render: (value: unknown) => <span className="font-semibold text-gray-900">{formatCurrency(Number(value))}</span> },
    { key: "start_date", label: "Start Date", render: (value: unknown) => formatDate(String(value)) },
    { key: "end_date", label: "End Date", render: (value: unknown) => formatDate(String(value)) },
    { key: "status", label: "Status", render: (value: unknown) => <StatusBadge status={String(value)} /> },
  ];

  return (
    <div>
      <Header title="Contracts Management" subtitle="Track and manage all sponsorship contracts" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Contracts" value={contracts.length} icon="📝" color="blue" />
          <StatCard title="Active Contracts" value={activeContracts.length} icon="✅" color="green" />
          <StatCard title="Total Value" value={formatCurrency(totalValue)} icon="💰" color="purple" />
          <StatCard title="Avg Contract Value" value={formatCurrency(avgContractValue)} icon="📊" color="orange" />
        </div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">All Contracts</h2>
            <p className="text-sm text-gray-500">View and manage sponsorship agreements</p>
          </div>
          <CreateContractButton />
        </div>
        {isLoading ? <div className="bg-white rounded-xl p-12 text-center">Loading...</div> : <DataTable columns={columns} data={contracts} emptyMessage="No contracts found" />}
      </div>
    </div>
  );
}
