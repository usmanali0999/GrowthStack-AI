import { DollarSign, Users, Target, TrendingUp } from "lucide-react";
import { getDashboardStats, getRevenueChartData } from "@/lib/actions/dashboard";
import { StatsCard } from "@/components/dashboard/stats-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { RecentLeads } from "@/components/dashboard/recent-leads";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const chartData = await getRevenueChartData();

  if (!stats) {
    return <div className="text-slate-400">No data available</div>;
  }

  const formatCurrency = (num: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Welcome back! Here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          change={stats.monthlyGrowth}
          icon={DollarSign}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatsCard
          title="Total Leads"
          value={stats.totalLeads.toString()}
          change={8.2}
          icon={Users}
          gradient="from-purple-500 to-pink-400"
        />
        <StatsCard
          title="Active Deals"
          value={stats.totalDeals.toString()}
          change={-2.4}
          icon={Target}
          gradient="from-orange-500 to-red-400"
        />
        <StatsCard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          change={5.1}
          icon={TrendingUp}
          gradient="from-green-500 to-emerald-400"
        />
      </div>

      {/* Charts + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={chartData} />
        </div>
        <div>
          <RecentLeads leads={stats.recentLeads} />
        </div>
      </div>
    </div>
  );
}