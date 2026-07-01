"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getDashboardStats() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) {
    return null;
  }

  const orgId = session.user.organizationId;

  const [totalLeads, totalClients, totalDeals, deals, recentLeads] =
    await Promise.all([
      prisma.lead.count({ where: { organizationId: orgId } }),
      prisma.client.count({ where: { organizationId: orgId } }),
      prisma.deal.count({ where: { organizationId: orgId } }),
      prisma.deal.findMany({
        where: { organizationId: orgId, stage: "CLOSED_WON" },
        select: { value: true },
      }),
      prisma.lead.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const totalRevenue = deals.reduce((sum, deal) => sum + deal.value, 0);
  const convertedLeads = await prisma.lead.count({
    where: { organizationId: orgId, status: "CONVERTED" },
  });
  const conversionRate =
    totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  return {
    totalRevenue,
    totalLeads,
    totalClients,
    totalDeals,
    conversionRate,
    monthlyGrowth: 12.5,
    recentLeads,
  };
}

export async function getRevenueChartData() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) return [];

  const orgId = session.user.organizationId;

  const deals = await prisma.deal.findMany({
    where: { organizationId: orgId, stage: "CLOSED_WON" },
    select: { value: true, createdAt: true },
  });

  const monthlyData: Record<string, number> = {};
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  months.forEach((m) => (monthlyData[m] = 0));

  deals.forEach((deal) => {
    const monthName = months[new Date(deal.createdAt).getMonth()];
    monthlyData[monthName] += deal.value;
  });

  return months.map((month) => ({
    month,
    revenue: monthlyData[month],
  }));
}