import { Users, DollarSign, TrendingUp, CheckCircle2 } from "lucide-react";
import { getLeads } from "@/lib/actions/leads";
import { LeadsTable } from "@/components/crm/leads-table";
import { LeadFormDialog } from "@/components/crm/lead-form-dialog";
import { StatsCard } from "@/components/dashboard/stats-card";

export default async function CRMPage() {
  const leads = await getLeads();

  const totalValue = leads.reduce((sum, l) => sum + (l.value || 0), 0);
  const convertedCount = leads.filter((l) => l.status === "CONVERTED").length;
  const activeCount = leads.filter((l) => !["CONVERTED", "LOST"].includes(l.status)).length;
  const conversionRate = leads.length > 0 ? Math.round((convertedCount / leads.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">CRM — Leads</h1>
          <p className="text-slate-400 mt-1">Manage your leads and pipeline</p>
        </div>
        <LeadFormDialog />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Leads"
          value={leads.length.toString()}
          icon={Users}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatsCard
          title="Active Leads"
          value={activeCount.toString()}
          icon={TrendingUp}
          gradient="from-purple-500 to-pink-400"
        />
        <StatsCard
          title="Pipeline Value"
          value={`$${totalValue.toLocaleString()}`}
          icon={DollarSign}
          gradient="from-orange-500 to-red-400"
        />
        <StatsCard
          title="Conversion Rate"
          value={`${conversionRate}%`}
          icon={CheckCircle2}
          gradient="from-green-500 to-emerald-400"
        />
      </div>

      {/* Table */}
      <LeadsTable leads={leads} />
    </div>
  );
}