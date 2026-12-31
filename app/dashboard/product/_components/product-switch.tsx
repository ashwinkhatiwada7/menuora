"use client";
import { Switch } from "@/components/ui/switch";
import api, { isApiError } from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";

export function ProductSwitch({
  value,
  productId,
}: {
  value: boolean;
  productId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(value);
  const [optimistic, setOptimistic] = useOptimistic(status);
  const router = useRouter();
  async function handleProductStatus(next: boolean) {
    if (isPending) return;

    startTransition(async () => {
      setOptimistic(next);
      try {
        const response = await api.patch<ApiSuccessResponse<{ name: string }>>(
          `/api/product/${productId}`,
          {
            isActive: next,
          },
        );
        const result = await response.data;
        setStatus(next);
        toast.success(`Product ${result.data.name} updated successfully`);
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
      checked={optimistic}
      disabled={isPending}
      onCheckedChange={(checked) => handleProductStatus(checked)}
    />
  );
}

export function ProductTodaySpecialSwitch({
  value,
  productId,
}: {
  value: boolean;
  productId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(value);
  const [optimistic, setOptimistic] = useOptimistic(status);

  async function handleProductStatus(next: boolean) {
    if (isPending) return;

    startTransition(async () => {
      setOptimistic(next);
      try {
        const response = await api.patch<ApiSuccessResponse<{ name: string }>>(
          `/api/product/${productId}`,
          {
            isTodaySpecial: next,
          },
        );
        const result = await response.data;
        setStatus(next);
        toast.success(`Marked ${result.data.name} for Today's Special `);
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
      checked={optimistic}
      disabled={isPending}
      onCheckedChange={(checked) => handleProductStatus(checked)}
    />
  );
}
