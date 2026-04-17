"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import { getDeliverables, getContracts } from "@/app/actions";
import CreateDeliverableButton from "./CreateDeliverableButton";
import DeliverableActions from "./DeliverableActions";

export default function DeliverablesTable() {
  const [deliverables, setDeliverables] = useState<Record<string, unknown>[]>([]);
  const [contracts, setContracts] = useState<Record<string, unknown>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [delData, conData] = await Promise.all([
          getDeliverables(),
          getContracts(),
        ]);
        setDeliverables(delData as Record<string, unknown>[]);
        setContracts(conData as Record<string, unknown>[]);
      } catch (error) {
        console.error("Failed to fetch deliverables:", error);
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
      key: "title",
      label: "Deliverable",
      render: (value: unknown, item: Record<string, unknown>) => (
        <div>
          <p className="font-medium text-gray-900">{String(value)}</p>
          <p className="text-sm text-gray-500">
            {String(item.description || "")}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (value: unknown) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
          {value === "social_media" && "📱 Social Media"}
          {value === "logo_placement" && "🎨 Logo Placement"}
          {value === "event" && "🎪 Event"}
          {value === "other" && "📋 Other"}
        </span>
      ),
    },
    {
      key: "contract",
      label: "Contract",
      render: (_: unknown, item: Record<string, unknown>) => {
        const contract = item.contract as {
          title?: string;
          club?: { name?: string };
        } | undefined;
        return (
          <div>
            <p className="font-medium text-gray-900">
              {contract?.title || "Unknown"}
            </p>
            <p className="text-sm text-gray-500">
              {contract?.club?.name || ""}
            </p>
          </div>
        );
      },
    },
    {
      key: "progress",
      label: "Progress",
      render: (value: unknown) => (
        <div className="w-32">
          <ProgressBar
            progress={Number(value) || 0}
            showLabel={false}
            size="sm"
            color={
              Number(value) === 100
                ? "green"
                : Number(value) > 50
                ? "blue"
                : "orange"
            }
          />
        </div>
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
        const isOverdue =
          status !== "completed" && new Date(String(value)) < new Date();
        return (
          <span className={isOverdue ? "text-red-600 font-medium" : ""}>
            {formatDate(String(value))}
            {isOverdue && " (Overdue)"}
          </span>
        );
      },
    },
    {
      key: "id",
      label: "Actions",
      render: (value: unknown, item: Record<string, unknown>) => (
        <DeliverableActions
          deliverableId={String(value)}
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
      data={deliverables}
      emptyMessage="No deliverables found. Create deliverables for your contracts."
    />
  );
}
