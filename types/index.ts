import type { LeadStatus, DealStage, Role, Plan } from "@prisma/client";

export type { LeadStatus, DealStage, Role, Plan };

export interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: Role;
  organizationId: string | null;
}

export interface DashboardStats {
  totalRevenue: number;
  totalLeads: number;
  totalClients: number;
  totalDeals: number;
  conversionRate: number;
  monthlyGrowth: number;
}

export interface CreateLeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  value?: number;
  source?: string;
  notes?: string;
}

export interface CreateDealInput {
  title: string;
  value: number;
  clientId: string;
  probability?: number;
  closeDate?: Date;
  notes?: string;
}