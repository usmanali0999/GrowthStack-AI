import { CheckCircle2, AlertTriangle, Info, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AIInsight } from "@/lib/actions/ai-insights";

interface InsightCardProps {
  insight: AIInsight;
}

const config = {
  success: {
    icon: CheckCircle2,
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    iconBg: "from-green-500 to-emerald-400",
    text: "text-green-400",
    label: "Success",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    iconBg: "from-orange-500 to-red-400",
    text: "text-orange-400",
    label: "Warning",
  },
  info: {
    icon: Info,
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    iconBg: "from-blue-500 to-cyan-400",
    text: "text-blue-400",
    label: "Info",
  },
  opportunity: {
    icon: Sparkles,
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    iconBg: "from-purple-500 to-pink-400",
    text: "text-purple-400",
    label: "Opportunity",
  },
};

export function InsightCard({ insight }: InsightCardProps) {
  const style = config[insight.type];
  const Icon = style.icon;

  return (
    <div className={cn(
      "p-6 rounded-2xl border transition-all hover:scale-[1.01]",
      "bg-white/5 border-white/10 hover:border-white/20"
    )}>
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br flex-shrink-0",
          style.iconBg
        )}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h3 className="text-lg font-semibold text-white">{insight.title}</h3>
            <span className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full border",
              style.bg,
              style.border,
              style.text
            )}>
              {style.label}
            </span>
            {insight.metric && (
              <span className="text-xs font-semibold text-white bg-white/10 px-2 py-0.5 rounded-full">
                {insight.metric}
              </span>
            )}
          </div>

          <p className="text-slate-400 text-sm leading-relaxed mb-3">
            {insight.description}
          </p>

          {insight.action && (
            <div className="flex items-center gap-2 text-sm text-blue-400 font-medium">
              <ArrowRight className="w-4 h-4" />
              <span>{insight.action}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}