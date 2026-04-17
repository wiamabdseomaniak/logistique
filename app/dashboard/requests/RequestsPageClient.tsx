"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getRecentRequests, updateRequestStatus } from "@/app/actions";
import RequestActions from "./RequestActions";

export default function RequestsPageClient() {
  const [requests, setRequests] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getRecentRequests(50);
        setRequests(data as Record<string, unknown>[]);
      } catch (error) {
        console.error("Failed to fetch requests:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const columns = [
    {
      key: "club",
      label: "Club",
      render: (_: unknown, item: Record<string, unknown>) => {
        const club = item.club as { name?: string } | undefined;
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-semibold">
              {club?.name?.charAt(0) || "C"}
            </div>
            <p className="font-medium text-gray-900">{club?.name || "N/A"}</p>
          </div>
        );
      },
    },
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
            <p className="font-medium text-gray-900">{sponsor?.name || "N/A"}</p>
          </div>
        );
      },
    },
    {
      key: "message",
      label: "Message",
      render: (value: unknown) => <p className="text-sm text-gray-600 max-w-xs truncate">{String(value) || "No message provided"}</p>,
    },
    {
      key: "proposed_amount",
      label: "Proposed Amount",
      render: (value: unknown) => value ? <span className="font-semibold text-gray-900">${Number(value).toLocaleString()}</span> : <span className="text-gray-400">Not specified</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (value: unknown) => <StatusBadge status={String(value)} />,
    },
    {
      key: "created_at",
      label: "Date",
      render: (value: unknown) => formatDate(String(value)),
    },
    {
      key: "id",
      label: "Actions",
      render: (value: unknown, item: Record<string, unknown>) => <RequestActions requestId={String(value)} currentStatus={String(item.status || "")} />,
    },
  ];

  return (
    <div>
      <Header title="Sponsorship Requests" subtitle="Manage incoming sponsorship requests from clubs" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <SummaryCard title="Total Requests" count={requests.length} icon="📋" color="blue" />
          <SummaryCard title="Pending" count={requests.filter((r) => r.status === "pending").length} icon="⏳" color="yellow" />
          <SummaryCard title="Accepted" count={requests.filter((r) => r.status === "accepted").length} icon="✅" color="green" />
        </div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">All Requests</h2>
          <p className="text-sm text-gray-500">Review and respond to sponsorship requests</p>
        </div>
        {isLoading ? <div className="bg-white rounded-xl p-12 text-center">Loading...</div> : <DataTable columns={columns} data={requests} emptyMessage="No sponsorship requests yet" />}
      </div>
    </div>
  );
}

function SummaryCard({ title, count, icon, color }: { title: string; count: number; icon: string; color: "blue" | "yellow" | "green" | "red" }) {
  const colors = { blue: "bg-blue-50 text-blue-600", yellow: "bg-yellow-50 text-yellow-600", green: "bg-green-50 text-green-600", red: "bg-red-50 text-red-600" };
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{count}</p>
        </div>
        <div className={`p-3 rounded-lg ${colors[color]}`}><span className="text-2xl">{icon}</span></div>
      </div>
    </div>
  );
}
