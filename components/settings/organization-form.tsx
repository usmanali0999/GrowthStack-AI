"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Building2 } from "lucide-react";
import { updateOrganization } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface OrganizationFormProps {
  defaultValues: {
    name: string;
    slug: string;
    plan: string;
  };
  isAdmin: boolean;
}

export function OrganizationForm({ defaultValues, isAdmin }: OrganizationFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: defaultValues.name } });

  const onSubmit = async (data: { name: string }) => {
    setIsLoading(true);
    const result = await updateOrganization(data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Organization updated");
    }
    setIsLoading(false);
  };

  const planColors: Record<string, string> = {
    FREE: "bg-slate-500/10 text-slate-400 border-slate-500/20",
    PRO: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    ENTERPRISE: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-400 rounded-xl flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Organization</h2>
            <p className="text-sm text-slate-400">Manage your workspace settings</p>
          </div>
        </div>

        <Badge className={planColors[defaultValues.plan]} variant="outline">
          {defaultValues.plan} Plan
        </Badge>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300">Organization Name</Label>
            <Input
              {...register("name", { required: "Name is required" })}
              placeholder="Acme Inc."
              disabled={!isAdmin}
              className="bg-white/5 border-white/10 text-white disabled:opacity-60"
            />
            {errors.name && <p className="text-red-400 text-xs">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Workspace ID</Label>
            <Input
              value={defaultValues.slug}
              disabled
              className="bg-white/5 border-white/10 text-slate-500 font-mono text-sm"
            />
          </div>
        </div>

        {!isAdmin && (
          <p className="text-xs text-slate-500 italic">
            Only administrators can edit organization settings
          </p>
        )}

        {isAdmin && (
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}