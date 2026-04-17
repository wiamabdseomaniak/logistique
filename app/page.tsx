import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Sponsorship Management Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Connect clubs with sponsors. Manage sponsorship operations with ease.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-8 py-4 text-base font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Go to Logistics Dashboard
            <svg
              className="ml-2 w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <FeatureCard
            title="Dashboard"
            description="View comprehensive analytics and KPIs for your sponsorship operations"
            icon="📊"
          />
          <FeatureCard
            title="Requests"
            description="Manage sponsorship requests from clubs and sponsors"
            icon="📋"
          />
          <FeatureCard
            title="Contracts"
            description="Track and manage active sponsorship contracts"
            icon="📝"
          />
          <FeatureCard
            title="Deliverables"
            description="Monitor and update deliverable completion progress"
            icon="✅"
          />
          <FeatureCard
            title="Payments"
            description="Track payment status and history"
            icon="💰"
          />
          <FeatureCard
            title="Logistics"
            description="Full logistics dashboard for sponsorship operations"
            icon="🚚"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
