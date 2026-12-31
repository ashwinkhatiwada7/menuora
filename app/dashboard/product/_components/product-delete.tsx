"use client";
import { useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import api, { isApiError } from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
interface DeleteProductProps {
  productId: string;
}
export default function ProductDelete({ productId }: DeleteProductProps) {
  const isMobile = useIsMobile();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  async function handleDelete(productId: string) {
    if (isPending) return;

    startTransition(async () => {
      try {
        const response = await api.delete<ApiSuccessResponse<{ name: string }>>(
          `/api/product/${productId}`,
        );
        const result = await response.data;
        router.refresh();

        toast.success(`Product ${result.data.name} deleted successfully`);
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
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size={isMobile ? "icon-xs" : "icon-sm"}>
          <Trash />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure to delete this category
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your data
            from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => handleDelete(productId)}>
            {isPending ? (
              <span>
                <Spinner /> Deleiting..
              </span>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
