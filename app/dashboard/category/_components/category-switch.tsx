"use client";
import { Switch } from "@/components/ui/switch";
import api, { isApiError } from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { isAPIError } from "better-auth/api";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
export default function CategorySwitch({
  value,
  categoryId,
}: {
  value: boolean;
  categoryId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  async function handleCategoryStatus(value: boolean) {
    if (isPending) return;

    startTransition(async () => {
      try {
        const response = await api.patch<ApiSuccessResponse<{ name: string }>>(
          `/api/category/${categoryId}`,
          {
            isActive: value,
          },
        );
        const result = await response.data;
        router.refresh();

        toast.success(`Category ${result.data.name} updated successfully`);
      } catch (error: any) {
        if (isApiError(error)) {
          toast.error(error.message);
          return;
        }
        toast.error(error?.message || "Something Went Wrong");
      }
    });
  }
  return (
    <Switch
      checked={value}
      disabled={isPending}
      onCheckedChange={(checked) => handleCategoryStatus(checked)}
    />
  );
}
