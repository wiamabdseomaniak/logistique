interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md" | "lg";
}

const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Pending" },
  accepted: { bg: "bg-green-100", text: "text-green-800", label: "Accepted" },
  rejected: { bg: "bg-red-100", text: "text-red-800", label: "Rejected" },
  active: { bg: "bg-blue-100", text: "text-blue-800", label: "Active" },
  expired: { bg: "bg-gray-100", text: "text-gray-800", label: "Expired" },
  terminated: { bg: "bg-red-100", text: "text-red-800", label: "Terminated" },
  in_progress: { bg: "bg-blue-100", text: "text-blue-800", label: "In Progress" },
  completed: { bg: "bg-green-100", text: "text-green-800", label: "Completed" },
  paid: { bg: "bg-green-100", text: "text-green-800", label: "Paid" },
  overdue: { bg: "bg-red-100", text: "text-red-800", label: "Overdue" },
  cancelled: { bg: "bg-gray-100", text: "text-gray-800", label: "Cancelled" },
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-1.5 text-base",
};

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const style = statusStyles[status] || {
    bg: "bg-gray-100",
    text: "text-gray-800",
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${style.bg} ${style.text} ${sizeClasses[size]}`}
    >
      {style.label}
    </span>
  );
}
