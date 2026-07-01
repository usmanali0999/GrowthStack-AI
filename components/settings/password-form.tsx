"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Lock } from "lucide-react";
import { changePassword } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormData = {
  currentPassword: string;
  newPassword: string;
};

export function PasswordForm() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    const result = await changePassword(data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Password changed successfully");
      reset();
    }
    setIsLoading(false);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-400 rounded-xl flex items-center justify-center">
          <Lock className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Change Password</h2>
          <p className="text-sm text-slate-400">Update your account password</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300">Current Password</Label>
            <Input
              {...register("currentPassword", { required: "Current password required" })}
              type="password"
              placeholder="••••••••"
              className="bg-white/5 border-white/10 text-white"
            />
            {errors.currentPassword && <p className="text-red-400 text-xs">{errors.currentPassword.message}</p>}
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">New Password</Label>
            <Input
              {...register("newPassword", {
                required: "New password required",
                minLength: { value: 8, message: "Min 8 characters" },
              })}
              type="password"
              placeholder="At least 8 characters"
              className="bg-white/5 border-white/10 text-white"
            />
            {errors.newPassword && <p className="text-red-400 text-xs">{errors.newPassword.message}</p>}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}