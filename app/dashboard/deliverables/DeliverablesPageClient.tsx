"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import { getDeliverables, getContracts } from "@/app/actions";
import CreateDeliverableButton from "./CreateDeliverableButton";
import DeliverableActions from "./DeliverableActions";

interface ContractType {
  id: string;
  title: string;
  club?: { name: string };
  sponsor?: { name: string };
}

export default function DeliverablesPageClient() {
  const [deliverables, setDeliverables] = useState<Record<string, unknown>[]>([]);
  const [contracts, setContracts] = useState<ContractType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [delData, conData] = await Promise.all([getDeliverables(), getContracts()]);
        setDeliverables(delData as Record<string, unknown>[]);
        setContracts(conData as ContractType[]);
      } catch (error) {
        console.error("Failed to fetch deliverables:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const pending = deliverables.filter((d) => d.status === "pending").length;
  const inProgress = deliverables.filter((d) => d.status === "in_progress").length;
  const completed = deliverables.filter((d) => d.status === "completed").length;
  const completionRate = deliverables.length > 0 ? Math.round((completed / deliverables.length) * 100) : 0;
  const overdueCount = deliverables.filter((d) => d.status !== "completed" && new Date(d.due_date as string) < new Date()).length;

  const deliverablesByContract = deliverables.reduce<Record<string, { total: number; completed: number }>>((acc, d) => {
    const key = d.contract_id as string;
    if (!acc[key]) acc[key] = { total: 0, completed: 0 };
    acc[key].total++;
    if (d.status === "completed") acc[key].completed++;
    return acc;
  }, {});

  const columns = [
    {
      key: "title",
      label: "Deliverable",
      render: (value: unknown, item: Record<string, unknown>) => (
        <div>
          <p className="font-medium text-gray-900">{String(value)}</p>
          <p className="text-sm text-gray-500">{String(item.description || "")}</p>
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
        const contract = item.contract as { title?: string; club?: { name?: string } } | undefined;
        return (
          <div>
            <p className="font-medium text-gray-900">{contract?.title || "Unknown"}</p>
            <p className="text-sm text-gray-500">{contract?.club?.name || ""}</p>
          </div>
        );
      },
    },
    {
      key: "progress",
      label: "Progress",
      render: (value: unknown) => (
        <div className="w-32">
          <ProgressBar progress={Number(value) || 0} showLabel={false} size="sm" color={Number(value) === 100 ? "green" : Number(value) > 50 ? "blue" : "orange"} />
        </div>
      ),
    },
    { key: "status", label: "Status", render: (value: unknown) => <StatusBadge status={String(value)} /> },
    {
      key: "due_date",
      label: "Due Date",
      render: (value: unknown, item: Record<string, unknown>) => {
        const status = String(item.status || "");
        const isOverdue = status !== "completed" && new Date(String(value)) < new Date();
        return <span className={isOverdue ? "text-red-600 font-medium" : ""}>{formatDate(String(value))}{isOverdue && " (Overdue)"}</span>;
      },
    },
    {
      key: "id",
      label: "Actions",
      render: (value: unknown, item: Record<string, unknown>) => <DeliverableActions deliverableId={String(value)} currentStatus={String(item.status || "")} />,
    },
  ];

  return (
    <div>
      <Header title="Deliverables Tracking" subtitle="Monitor and manage sponsorship deliverables" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <StatCard title="Total Deliverables" value={deliverables.length} icon="📋" color="blue" />
          <StatCard title="Pending" value={pending} icon="⏳" color="yellow" />
          <StatCard title="In Progress" value={inProgress} icon="🔄" color="blue" />
          <StatCard title="Completed" value={completed} icon="✅" color="green" />
          <StatCard title="Overdue" value={overdueCount} icon="⚠️" color="red" />
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Overall Progress</h2>
              <p className="text-sm text-gray-500">Deliverables completion across all contracts</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-blue-600">{completionRate}%</p>
              <p className="text-sm text-gray-500">{completed} of {deliverables.length} completed</p>
            </div>
          </div>
          <ProgressBar progress={completionRate} size="lg" color="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">By Type</h2>
            <div className="space-y-4">
              <TypeCard type="Social Media" icon="📱" count={deliverables.filter((d) => d.type === "social_media").length} completed={deliverables.filter((d) => d.type === "social_media" && d.status === "completed").length} color="bg-blue-50 text-blue-600" />
              <TypeCard type="Logo Placement" icon="🎨" count={deliverables.filter((d) => d.type === "logo_placement").length} completed={deliverables.filter((d) => d.type === "logo_placement" && d.status === "completed").length} color="bg-purple-50 text-purple-600" />
              <TypeCard type="Events" icon="🎪" count={deliverables.filter((d) => d.type === "event").length} completed={deliverables.filter((d) => d.type === "event" && d.status === "completed").length} color="bg-green-50 text-green-600" />
            </div>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contract Progress</h2>
            <div className="space-y-3">
              {contracts.slice(0, 5).map((contract) => {
                const club = contract.club as { name?: string } | undefined;
                const sponsor = contract.sponsor as { name?: string } | undefined;
                const progress = deliverablesByContract[contract.id as string] || { total: 0, completed: 0 };
                const percentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
                return (
                  <div key={String(contract.id)} className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">{contract.title as string}</h3>
                        <p className="text-sm text-gray-500">{club?.name} × {sponsor?.name}</p>
                      </div>
                      <span className="text-sm font-medium text-gray-700">{progress.completed}/{progress.total}</span>
                    </div>
                    <ProgressBar progress={percentage} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">All Deliverables</h2>
            <p className="text-sm text-gray-500">Track individual deliverable status and progress</p>
          </div>
          <CreateDeliverableButton contracts={contracts} />
        </div>
        {isLoading ? <div className="bg-white rounded-xl p-12 text-center">Loading...</div> : <DataTable columns={columns} data={deliverables} emptyMessage="No deliverables found" />}
      </div>
    </div>
  );
}

function TypeCard({ type, icon, count, completed, color }: { type: string; icon: string; count: number; completed: number; color: string }) {
  const percentage = count > 0 ? Math.round((completed / count) * 100) : 0;
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xl">{icon}</span>
        <span className="text-sm font-medium">{completed}/{count}</span>
      </div>
      <h3 className="font-semibold text-gray-900">{type}</h3>
      <div className="mt-2 h-1.5 bg-white bg-opacity-50 rounded-full">
        <div className="h-full bg-white rounded-full transition-all" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
