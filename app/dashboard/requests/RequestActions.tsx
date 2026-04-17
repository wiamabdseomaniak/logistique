"use client";

import { useState } from "react";
import { updateRequestStatus } from "@/app/actions";

interface RequestActionsProps {
  requestId: string;
  currentStatus: string;
}

export default function RequestActions({
  requestId,
  currentStatus,
}: RequestActionsProps) {
  const [isLoading, setIsLoading] = useState(false);

  if (currentStatus !== "pending") {
    return <StatusBadgeDisplay status={currentStatus} />;
  }

  const handleAccept = async () => {
    setIsLoading(true);
    try {
      await updateRequestStatus(requestId, "accepted");
    } catch (error) {
      console.error("Failed to accept request:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    setIsLoading(true);
    try {
      await updateRequestStatus(requestId, "rejected");
    } catch (error) {
      console.error("Failed to reject request:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleAccept}
        disabled={isLoading}
        className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Processing..." : "Accept"}
      </button>
      <button
        onClick={handleReject}
        disabled={isLoading}
        className="px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Reject
      </button>
    </div>
  );
}

function StatusBadgeDisplay({ status }: { status: string }) {
  const styles: Record<string, { bg: string; text: string }> = {
    accepted: { bg: "bg-green-100", text: "text-green-800" },
    rejected: { bg: "bg-red-100", text: "text-red-800" },
    pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
  };

  const style = styles[status] || { bg: "bg-gray-100", text: "text-gray-800" };

  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-medium ${style.bg} ${style.text}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
