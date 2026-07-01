"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface LeadSourcesChartProps {
  data: { source: string; count: number }[];
}

export function LeadSourcesChart({ data }: LeadSourcesChartProps) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Lead Sources</h3>
        <p className="text-sm text-slate-400">Where your leads are coming from</p>
      </div>

      {data.length === 0 ? (
        <div className="h-80 flex items-center justify-center text-slate-500 text-sm">
          No source data available
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
              <XAxis type="number" stroke="#64748b" fontSize={12} />
              <YAxis dataKey="source" type="category" stroke="#64748b" fontSize={12} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #ffffff20",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                cursor={{ fill: "#ffffff05" }}
              />
              <Bar dataKey="count" fill="url(#barGradient)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}