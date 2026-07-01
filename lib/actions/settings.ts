"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

const orgSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters"),
});

export async function getUserSettings() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { organization: true },
  });

  if (!user) return null;

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
    },
    organization: user.organization,
  };
}

export async function updateProfile(data: z.infer<typeof profileSchema>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Unauthorized" };

  const validation = profileSchema.safeParse(data);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: validation.data.email },
    });

    if (existing && existing.id !== session.user.id) {
      return { error: "Email already in use" };
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: validation.data,
    });

    revalidatePath("/settings");
    return { success: true };
  } catch {
    return { error: "Failed to update profile" };
  }
}

export async function changePassword(data: z.infer<typeof passwordSchema>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Unauthorized" };

  const validation = passwordSchema.safeParse(data);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || !user.password) {
      return { error: "User not found" };
    }

    const isValid = await bcrypt.compare(data.currentPassword, user.password);
    if (!isValid) {
      return { error: "Current password is incorrect" };
    }

    const hashed = await bcrypt.hash(data.newPassword, 10);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashed },
    });

    return { success: true };
  } catch {
    return { error: "Failed to change password" };
  }
}

export async function updateOrganization(data: z.infer<typeof orgSchema>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) return { error: "Unauthorized" };

  if (session.user.role !== "ADMIN") {
    return { error: "Only admins can update organization" };
  }

  const validation = orgSchema.safeParse(data);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    await prisma.organization.update({
      where: { id: session.user.organizationId },
      data: validation.data,
    });

    revalidatePath("/settings");
    return { success: true };
  } catch {
    return { error: "Failed to update organization" };
  }
}

export async function deleteAccount() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { error: "Unauthorized" };

  try {
    // Delete user (cascades to related records)
    await prisma.user.delete({
      where: { id: session.user.id },
    });

    return { success: true };
  } catch {
    return { error: "Failed to delete account" };
  }
}