"use client";
import React, { useState, useTransition } from "react";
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
import { Span } from "next/dist/trace";
import { Spinner } from "@/components/ui/spinner";
interface DeleteCategoryProps {
  categoryId: string;
}
export default function DeleteCategory({ categoryId }: DeleteCategoryProps) {
  const isMobile = useIsMobile();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  async function handleDelete(categoryId: string) {
    if (isPending) return;

    startTransition(async () => {
      try {
        const response = await api.delete<ApiSuccessResponse<{ name: string }>>(
          `/api/category/${categoryId}`,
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
          <AlertDialogAction onClick={() => handleDelete(categoryId)}>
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
