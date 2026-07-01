import { Bot, Sparkles, TrendingUp, DollarSign, Users, Target } from "lucide-react";
import { getAIInsights } from "@/lib/actions/ai-insights";
import { InsightCard } from "@/components/ai-insights/insight-card";
import { StatsCard } from "@/components/dashboard/stats-card";

export default async function AIInsightsPage() {
  const data = await getAIInsights();

  if (!data) {
    return <div className="text-slate-400">No data available</div>;
  }

  const { insights, stats, hasOpenAI } = data;

  const formatCurrency = (num: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AI Insights</h1>
              <p className="text-slate-400 text-sm">Smart recommendations to grow your business</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
          <div className={`w-2 h-2 rounded-full ${hasOpenAI ? "bg-green-400 animate-pulse" : "bg-yellow-400"}`} />
          <span className="text-xs text-slate-300 font-medium">
            {hasOpenAI ? "GPT-4 Powered" : "Smart Analytics Mode"}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={DollarSign}
          gradient="from-green-500 to-emerald-400"
        />
        <StatsCard
          title="Pipeline Value"
          value={formatCurrency(stats.pipelineValue)}
          icon={TrendingUp}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatsCard
          title="Total Leads"
          value={stats.totalLeads.toString()}
          icon={Users}
          gradient="from-purple-500 to-pink-400"
        />
        <StatsCard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          icon={Target}
          gradient="from-orange-500 to-red-400"
        />
      </div>

      {/* AI Insights Header */}
      <div className="flex items-center gap-2 pt-2">
        <Sparkles className="w-5 h-5 text-purple-400" />
        <h2 className="text-xl font-semibold text-white">Personalized Insights</h2>
        <span className="text-sm text-slate-500">({insights.length})</span>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {insights.map((insight, index) => (
          <InsightCard key={index} insight={insight} />
        ))}
      </div>
    </div>
  );
}