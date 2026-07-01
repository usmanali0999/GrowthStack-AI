"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface DealPipelineChartProps {
  data: { stage: string; count: number }[];
}

const stageColors = ["#3b82f6", "#a855f7", "#06b6d4", "#f97316", "#22c55e", "#ef4444"];

export function DealPipelineChart({ data }: DealPipelineChartProps) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Deal Pipeline</h3>
        <p className="text-sm text-slate-400">Number of deals in each stage</p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
            <XAxis dataKey="stage" stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #ffffff20",
                borderRadius: "8px",
                color: "#fff",
              }}
              cursor={{ fill: "#ffffff05" }}
            />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={stageColors[index % stageColors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}