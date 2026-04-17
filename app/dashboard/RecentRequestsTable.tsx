"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import { getRecentRequests, updateRequestStatus } from "@/app/actions";

export default function RecentRequestsTable() {
  const [requests, setRequests] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getRecentRequests(5);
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
        return club?.name || "N/A";
      },
    },
    {
      key: "sponsor",
      label: "Sponsor",
      render: (_: unknown, item: Record<string, unknown>) => {
        const sponsor = item.sponsor as { name?: string } | undefined;
        return sponsor?.name || "N/A";
      },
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
  ];

  if (isLoading) {
    return <div className="bg-white rounded-xl p-12 text-center">Loading...</div>;
  }

  return (
    <DataTable
      columns={columns}
      data={requests}
      emptyMessage="No recent requests"
    />
  );
}
