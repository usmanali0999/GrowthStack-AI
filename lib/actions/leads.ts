"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { leadSchema, type LeadInput } from "@/lib/validations/lead";

async function getOrgId() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) {
    throw new Error("Unauthorized");
  }
  return session.user.organizationId;
}

export async function getLeads() {
  const orgId = await getOrgId();
  return prisma.lead.findMany({
    where: { organizationId: orgId },
    orderBy: { createdAt: "desc" },
  });
}

export async function createLead(data: LeadInput) {
  const orgId = await getOrgId();

  const validation = leadSchema.safeParse(data);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    const lead = await prisma.lead.create({
      data: {
        ...validation.data,
        organizationId: orgId,
      },
    });
    revalidatePath("/crm");
    revalidatePath("/dashboard");
    return { success: true, lead };
  } catch {
    return { error: "Failed to create lead" };
  }
}

export async function updateLead(id: string, data: LeadInput) {
  const orgId = await getOrgId();

  const validation = leadSchema.safeParse(data);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    const lead = await prisma.lead.update({
      where: { id, organizationId: orgId },
      data: validation.data,
    });
    revalidatePath("/crm");
    revalidatePath("/dashboard");
    return { success: true, lead };
  } catch {
    return { error: "Failed to update lead" };
  }
}

export async function deleteLead(id: string) {
  const orgId = await getOrgId();
  try {
    await prisma.lead.delete({
      where: { id, organizationId: orgId },
    });
    revalidatePath("/crm");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { error: "Failed to delete lead" };
  }
}