"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getAnalyticsData() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) return null;

  const orgId = session.user.organizationId;

  const [leads, deals, clients] = await Promise.all([
    prisma.lead.findMany({
      where: { organizationId: orgId },
      select: { status: true, value: true, createdAt: true, source: true },
    }),
    prisma.deal.findMany({
      where: { organizationId: orgId },
      select: { stage: true, value: true, createdAt: true },
    }),
    prisma.client.findMany({
      where: { organizationId: orgId },
      select: { totalValue: true, createdAt: true },
    }),
  ]);

  // Lead Status Distribution
  const leadStatusData = [
    { name: "New", value: leads.filter((l) => l.status === "NEW").length, color: "#3b82f6" },
    { name: "Contacted", value: leads.filter((l) => l.status === "CONTACTED").length, color: "#eab308" },
    { name: "Qualified", value: leads.filter((l) => l.status === "QUALIFIED").length, color: "#a855f7" },
    { name: "Proposal", value: leads.filter((l) => l.status === "PROPOSAL").length, color: "#06b6d4" },
    { name: "Negotiation", value: leads.filter((l) => l.status === "NEGOTIATION").length, color: "#f97316" },
    { name: "Converted", value: leads.filter((l) => l.status === "CONVERTED").length, color: "#22c55e" },
    { name: "Lost", value: leads.filter((l) => l.status === "LOST").length, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  // Deal Pipeline
  const dealPipelineData = [
    { stage: "Prospect", count: deals.filter((d) => d.stage === "PROSPECT").length },
    { stage: "Qualified", count: deals.filter((d) => d.stage === "QUALIFIED").length },
    { stage: "Proposal", count: deals.filter((d) => d.stage === "PROPOSAL").length },
    { stage: "Negotiation", count: deals.filter((d) => d.stage === "NEGOTIATION").length },
    { stage: "Won", count: deals.filter((d) => d.stage === "CLOSED_WON").length },
    { stage: "Lost", count: deals.filter((d) => d.stage === "CLOSED_LOST").length },
  ];

  // Monthly Performance (last 6 months)
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { month: months[d.getMonth()], year: d.getFullYear(), key: `${d.getFullYear()}-${d.getMonth()}` };
  });

  const monthlyPerformance = last6Months.map(({ month, year, key }) => {
    const [y, m] = key.split("-").map(Number);
    const monthLeads = leads.filter((l) => {
      const d = new Date(l.createdAt);
      return d.getFullYear() === y && d.getMonth() === m;
    }).length;
    const monthDeals = deals.filter((d) => {
      const dt = new Date(d.createdAt);
      return dt.getFullYear() === y && dt.getMonth() === m && d.stage === "CLOSED_WON";
    });
    const revenue = monthDeals.reduce((sum, d) => sum + d.value, 0);
    return { month: `${month} ${year.toString().slice(2)}`, leads: monthLeads, revenue };
  });

  // Lead Sources
  const sourceMap: Record<string, number> = {};
  leads.forEach((l) => {
    const src = l.source || "Direct";
    sourceMap[src] = (sourceMap[src] || 0) + 1;
  });
  const leadSourcesData = Object.entries(sourceMap).map(([source, count]) => ({
    source,
    count,
  }));

  // Key Metrics
  const totalRevenue = deals.filter((d) => d.stage === "CLOSED_WON").reduce((s, d) => s + d.value, 0);
  const totalPipelineValue = deals
    .filter((d) => !["CLOSED_WON", "CLOSED_LOST"].includes(d.stage))
    .reduce((s, d) => s + d.value, 0);
  const wonDeals = deals.filter((d) => d.stage === "CLOSED_WON").length;
  const totalDeals = deals.length;
  const winRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;
  const avgDealSize = wonDeals > 0 ? Math.round(totalRevenue / wonDeals) : 0;

  return {
    leadStatusData,
    dealPipelineData,
    monthlyPerformance,
    leadSourcesData,
    metrics: {
      totalRevenue,
      totalPipelineValue,
      winRate,
      avgDealSize,
      totalLeads: leads.length,
      totalClients: clients.length,
    },
  };
}