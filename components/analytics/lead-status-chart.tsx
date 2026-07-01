"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface DataItem {
  name: string;
  value: number;
  color: string;
}

interface LeadStatusChartProps {
  data: DataItem[];
}

export function LeadStatusChart({ data }: LeadStatusChartProps) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Lead Status Distribution</h3>
        <p className="text-sm text-slate-400">Breakdown of leads by their current status</p>
      </div>

      {data.length === 0 ? (
        <div className="h-80 flex items-center justify-center text-slate-500 text-sm">
          No lead data available
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #ffffff20",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Legend
                wrapperStyle={{ color: "#94a3b8", fontSize: "12px" }}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}