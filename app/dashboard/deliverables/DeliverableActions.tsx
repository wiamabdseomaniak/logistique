"use client";

import { useState } from "react";
import { updateDeliverableStatus } from "@/app/actions";

interface DeliverableActionsProps {
  deliverableId: string;
  currentStatus: string;
}

export default function DeliverableActions({
  deliverableId,
  currentStatus,
}: DeliverableActionsProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = async () => {
    setIsLoading(true);
    try {
      await updateDeliverableStatus(deliverableId, "in_progress", 25);
    } catch (error) {
      console.error("Failed to update deliverable:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      await updateDeliverableStatus(deliverableId, "completed");
    } catch (error) {
      console.error("Failed to complete deliverable:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (currentStatus === "completed") {
    return (
      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
        ✓ Completed
      </span>
    );
  }

  if (currentStatus === "in_progress") {
    return (
      <button
        onClick={handleComplete}
        disabled={isLoading}
        className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
      >
        {isLoading ? "Processing..." : "Mark Complete"}
      </button>
    );
  }

  return (
    <button
      onClick={handleStart}
      disabled={isLoading}
      className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {isLoading ? "Starting..." : "Start"}
    </button>
  );
}
