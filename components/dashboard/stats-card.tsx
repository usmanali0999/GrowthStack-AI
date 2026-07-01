import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  change?: number;
  icon: LucideIcon;
  gradient: string;
}

export function StatsCard({ title, value, change, icon: Icon, gradient }: StatsCardProps) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="group relative p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all overflow-hidden">
      <div className={cn("absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20", gradient)} />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br", gradient)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          {change !== undefined && (
            <div className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              isPositive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
            )}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(change)}%
            </div>
          )}
        </div>

        <div className="text-3xl font-bold text-white mb-1">{value}</div>
        <div className="text-sm text-slate-400">{title}</div>
      </div>
    </div>
  );
}