"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: "📊" },
  { name: "Logistics", href: "/dashboard/logistique", icon: "🚚" },
  { name: "Requests", href: "/dashboard/requests", icon: "📋" },
  { name: "Contracts", href: "/dashboard/contracts", icon: "📝" },
  { name: "Deliverables", href: "/dashboard/deliverables", icon: "✅" },
  { name: "Payments", href: "/dashboard/payments", icon: "💰" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">SponsorshipHub</h1>
        <p className="text-sm text-gray-400 mt-1">Logistics Dashboard</p>
      </div>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="border-t border-gray-700 pt-6">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
          >
            <span className="text-xl">🏠</span>
            <span className="font-medium">Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
