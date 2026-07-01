"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai";

export interface AIInsight {
  type: "success" | "warning" | "info" | "opportunity";
  title: string;
  description: string;
  metric?: string;
  action?: string;
}

async function getBusinessData(orgId: string) {
  const [leads, deals, clients] = await Promise.all([
    prisma.lead.findMany({ where: { organizationId: orgId } }),
    prisma.deal.findMany({ where: { organizationId: orgId } }),
    prisma.client.findMany({ where: { organizationId: orgId } }),
  ]);

  const totalRevenue = deals
    .filter((d) => d.stage === "CLOSED_WON")
    .reduce((s, d) => s + d.value, 0);
  const wonDeals = deals.filter((d) => d.stage === "CLOSED_WON").length;
  const lostDeals = deals.filter((d) => d.stage === "CLOSED_LOST").length;
  const convertedLeads = leads.filter((l) => l.status === "CONVERTED").length;
  const conversionRate = leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  const winRate = deals.length > 0 ? Math.round((wonDeals / deals.length) * 100) : 0;
  const avgDealSize = wonDeals > 0 ? Math.round(totalRevenue / wonDeals) : 0;
  const pipelineValue = deals
    .filter((d) => !["CLOSED_WON", "CLOSED_LOST"].includes(d.stage))
    .reduce((s, d) => s + d.value, 0);

  return {
    totalLeads: leads.length,
    totalDeals: deals.length,
    totalClients: clients.length,
    totalRevenue,
    wonDeals,
    lostDeals,
    conversionRate,
    winRate,
    avgDealSize,
    pipelineValue,
    leads,
    deals,
  };
}

// Smart Fallback Insights (No API required)
function generateSmartInsights(data: Awaited<ReturnType<typeof getBusinessData>>): AIInsight[] {
  const insights: AIInsight[] = [];

  // Revenue Analysis
  if (data.totalRevenue > 0) {
    insights.push({
      type: "success",
      title: "Revenue Performance",
      description: `Your business has generated $${data.totalRevenue.toLocaleString()} in total revenue from ${data.wonDeals} successful deals. Your average deal size is $${data.avgDealSize.toLocaleString()}.`,
      metric: `$${data.totalRevenue.toLocaleString()}`,
    });
  } else {
    insights.push({
      type: "info",
      title: "Getting Started",
      description: "Start closing deals to build your revenue baseline. Focus on qualifying your existing leads and moving them through the pipeline.",
      action: "Add your first deal in the CRM section",
    });
  }

  // Conversion Rate
  if (data.conversionRate >= 20) {
    insights.push({
      type: "success",
      title: "Strong Conversion Rate",
      description: `Excellent! Your ${data.conversionRate}% conversion rate is above industry average (10-15%). Keep leveraging what works well in your sales process.`,
      metric: `${data.conversionRate}%`,
    });
  } else if (data.conversionRate > 0 && data.conversionRate < 10) {
    insights.push({
      type: "warning",
      title: "Low Conversion Rate",
      description: `Your ${data.conversionRate}% conversion rate is below industry average. Consider improving lead qualification, follow-up cadence, and sales training.`,
      action: "Review your sales pipeline and identify drop-off points",
    });
  }

  // Pipeline Health
  if (data.pipelineValue > 0) {
    insights.push({
      type: "opportunity",
      title: "Pipeline Opportunity",
      description: `You have $${data.pipelineValue.toLocaleString()} worth of active deals in your pipeline. Focus on high-value opportunities to maximize closure rate.`,
      metric: `$${data.pipelineValue.toLocaleString()}`,
      action: "Prioritize deals in Negotiation and Proposal stages",
    });
  }

  // Lead Quality
  const newLeadsRatio = data.leads.filter((l) => l.status === "NEW").length / (data.totalLeads || 1);
  if (newLeadsRatio > 0.5 && data.totalLeads > 5) {
    insights.push({
      type: "warning",
      title: "Unattended Leads",
      description: `${Math.round(newLeadsRatio * 100)}% of your leads are still in "New" status. Prompt follow-up within 24 hours can increase conversion by up to 60%.`,
      action: "Contact new leads immediately",
    });
  }

  // Win Rate
  if (data.winRate > 0) {
    if (data.winRate >= 40) {
      insights.push({
        type: "success",
        title: "High Win Rate",
        description: `Your ${data.winRate}% win rate indicates strong sales execution. Document your winning strategies to scale success.`,
        metric: `${data.winRate}%`,
      });
    } else if (data.winRate < 25 && data.totalDeals > 5) {
      insights.push({
        type: "warning",
        title: "Win Rate Needs Attention",
        description: `${data.winRate}% win rate suggests deals are being lost. Analyze lost deals to identify common objections and pricing issues.`,
        action: "Review your last 5 lost deals for patterns",
      });
    }
  }

  // Client Growth
  if (data.totalClients > 0) {
    insights.push({
      type: "info",
      title: "Client Base",
      description: `You currently have ${data.totalClients} active client${data.totalClients > 1 ? "s" : ""}. Consider upselling and cross-selling strategies to increase customer lifetime value.`,
      metric: `${data.totalClients} clients`,
    });
  }

  // Growth Opportunity
  if (data.totalLeads > 10 && data.conversionRate < 20) {
    insights.push({
      type: "opportunity",
      title: "Growth Opportunity",
      description: `You have ${data.totalLeads} leads but conversion could be improved. Investing in sales automation and lead nurturing could significantly boost revenue.`,
      action: "Implement email drip campaigns for warm leads",
    });
  }

  // Empty state
  if (insights.length === 0 || (data.totalLeads === 0 && data.totalDeals === 0)) {
    insights.push({
      type: "info",
      title: "Welcome to AI Insights",
      description: "Add leads and deals to your CRM to unlock powerful AI-powered business insights and recommendations.",
      action: "Go to CRM and add your first lead",
    });
  }

  return insights;
}

// Real OpenAI Insights (if API key available)
async function generateAIInsights(data: Awaited<ReturnType<typeof getBusinessData>>): Promise<AIInsight[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return generateSmartInsights(data);

  try {
    const openai = new OpenAI({ apiKey });

    const prompt = `You are an expert business analyst. Analyze this CRM data and provide 5 actionable insights in JSON format.

Business Data:
- Total Leads: ${data.totalLeads}
- Total Deals: ${data.totalDeals}
- Won Deals: ${data.wonDeals}
- Lost Deals: ${data.lostDeals}
- Total Revenue: $${data.totalRevenue}
- Conversion Rate: ${data.conversionRate}%
- Win Rate: ${data.winRate}%
- Average Deal Size: $${data.avgDealSize}
- Pipeline Value: $${data.pipelineValue}
- Total Clients: ${data.totalClients}

Return ONLY a JSON array with this exact structure:
[
  {
    "type": "success" | "warning" | "info" | "opportunity",
    "title": "Short title",
    "description": "Detailed insight (2-3 sentences)",
    "metric": "Optional key metric",
    "action": "Optional recommended action"
  }
]`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) return generateSmartInsights(data);

    const parsed = JSON.parse(content);
    const insights = Array.isArray(parsed) ? parsed : parsed.insights || [];

    return insights.length > 0 ? insights : generateSmartInsights(data);
  } catch (error) {
    console.error("OpenAI Error:", error);
    return generateSmartInsights(data);
  }
}

export async function getAIInsights() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) return null;

  const data = await getBusinessData(session.user.organizationId);
  const insights = await generateAIInsights(data);

  return {
    insights,
    stats: {
      totalLeads: data.totalLeads,
      totalRevenue: data.totalRevenue,
      conversionRate: data.conversionRate,
      pipelineValue: data.pipelineValue,
    },
    hasOpenAI: !!process.env.OPENAI_API_KEY,
  };
}