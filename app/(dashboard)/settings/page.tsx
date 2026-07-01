import { redirect } from "next/navigation";
import { Settings as SettingsIcon } from "lucide-react";
import { getUserSettings } from "@/lib/actions/settings";
import { ProfileForm } from "@/components/settings/profile-form";
import { PasswordForm } from "@/components/settings/password-form";
import { OrganizationForm } from "@/components/settings/organization-form";
import { DangerZone } from "@/components/settings/danger-zone";

export default async function SettingsPage() {
  const data = await getUserSettings();

  if (!data) redirect("/login");

  const { user, organization } = data;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-800 rounded-xl flex items-center justify-center">
          <SettingsIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 text-sm">Manage your account and workspace preferences</p>
        </div>
      </div>

      {/* Profile */}
      <ProfileForm
        defaultValues={{
          name: user.name || "",
          email: user.email,
        }}
      />

      {/* Password */}
      <PasswordForm />

      {/* Organization */}
      {organization && (
        <OrganizationForm
          defaultValues={{
            name: organization.name,
            slug: organization.slug,
            plan: organization.plan,
          }}
          isAdmin={user.role === "ADMIN"}
        />
      )}

      {/* Danger Zone */}
      <DangerZone />
    </div>
  );
}