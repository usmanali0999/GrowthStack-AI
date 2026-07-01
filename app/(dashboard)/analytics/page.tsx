import { DollarSign, TrendingUp, Trophy, Target } from "lucide-react";
import { getAnalyticsData } from "@/lib/actions/analytics";
import { StatsCard } from "@/components/dashboard/stats-card";
import { LeadStatusChart } from "@/components/analytics/lead-status-chart";
import { DealPipelineChart } from "@/components/analytics/deal-pipeline-chart";
import { MonthlyPerformanceChart } from "@/components/analytics/monthly-performance-chart";
import { LeadSourcesChart } from "@/components/analytics/lead-sources-chart";

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();

  if (!data) {
    return <div className="text-slate-400">No data available</div>;
  }

  const { metrics } = data;

  const formatCurrency = (num: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 mt-1">Deep insights into your business performance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(metrics.totalRevenue)}
          icon={DollarSign}
          gradient="from-green-500 to-emerald-400"
        />
        <StatsCard
          title="Pipeline Value"
          value={formatCurrency(metrics.totalPipelineValue)}
          icon={TrendingUp}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatsCard
          title="Win Rate"
          value={`${metrics.winRate}%`}
          icon={Trophy}
          gradient="from-yellow-500 to-orange-400"
        />
        <StatsCard
          title="Avg Deal Size"
          value={formatCurrency(metrics.avgDealSize)}
          icon={Target}
          gradient="from-purple-500 to-pink-400"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeadStatusChart data={data.leadStatusData} />
        <DealPipelineChart data={data.dealPipelineData} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyPerformanceChart data={data.monthlyPerformance} />
        <LeadSourcesChart data={data.leadSourcesData} />
      </div>
    </div>
  );
}