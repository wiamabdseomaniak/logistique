"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getContracts } from "@/app/actions";

export default function ContractsTable() {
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
      key: "title",
      label: "Contract",
      render: (value: unknown, item: Record<string, unknown>) => (
        <div>
          <p className="font-medium text-gray-900">{String(value)}</p>
          <p className="text-sm text-gray-500">
            ID: {String(item.id).slice(0, 8)}...
          </p>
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
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-semibold">
              {sponsor?.name?.charAt(0) || "S"}
            </div>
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
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">
              {club?.name?.charAt(0) || "C"}
            </div>
            <div>
              <p className="font-medium text-gray-900">{club?.name || "N/A"}</p>
              <p className="text-sm text-gray-500">{club?.sport || ""}</p>
            </div>
          </div>
        );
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
      key: "start_date",
      label: "Start Date",
      render: (value: unknown) => formatDate(String(value)),
    },
    {
      key: "end_date",
      label: "End Date",
      render: (value: unknown) => formatDate(String(value)),
    },
    {
      key: "status",
      label: "Status",
      render: (value: unknown) => <StatusBadge status={String(value)} />,
    },
  ];

  if (isLoading) {
    return <div className="bg-white rounded-xl p-12 text-center">Loading...</div>;
  }

  return (
    <DataTable
      columns={columns}
      data={contracts}
      emptyMessage="No contracts found. Create your first contract to get started."
    />
  );
}
