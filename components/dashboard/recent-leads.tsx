import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Lead } from "@prisma/client";

interface RecentLeadsProps {
  leads: Lead[];
}

const statusColors: Record<string, string> = {
  NEW: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  CONTACTED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  QUALIFIED: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  PROPOSAL: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  NEGOTIATION: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  CONVERTED: "bg-green-500/10 text-green-400 border-green-500/20",
  LOST: "bg-red-500/10 text-red-400 border-red-500/20",
};

export function RecentLeads({ leads }: RecentLeadsProps) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Recent Leads</h3>
        <p className="text-sm text-slate-400">Latest 5 leads added</p>
      </div>

      <div className="space-y-3">
        {leads.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            No leads yet. Start adding leads from the CRM section.
          </div>
        ) : (
          leads.map((lead) => (
            <div key={lead.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-400 text-white text-xs">
                  {lead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{lead.name}</div>
                <div className="text-xs text-slate-500 truncate">{lead.email}</div>
              </div>
              <Badge className={statusColors[lead.status]} variant="outline">
                {lead.status}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}