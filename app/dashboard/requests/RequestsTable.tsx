"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getRecentRequests, updateRequestStatus } from "@/app/actions";
import RequestActions from "./RequestActions";

export default function RequestsTable() {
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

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
            <div>
              <p className="font-medium text-gray-900">{club?.name || "N/A"}</p>
            </div>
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
            <div>
              <p className="font-medium text-gray-900">{sponsor?.name || "N/A"}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "message",
      label: "Message",
      render: (value: unknown) => (
        <p className="text-sm text-gray-600 max-w-xs truncate">
          {String(value) || "No message provided"}
        </p>
      ),
    },
    {
      key: "proposed_amount",
      label: "Proposed Amount",
      render: (value: unknown) =>
        value ? (
          <span className="font-semibold text-gray-900">
            ${Number(value).toLocaleString()}
          </span>
        ) : (
          <span className="text-gray-400">Not specified</span>
        ),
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
      render: (value: unknown, item: Record<string, unknown>) => (
        <RequestActions
          requestId={String(value)}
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
      data={requests}
      emptyMessage="No sponsorship requests yet"
    />
  );
}
