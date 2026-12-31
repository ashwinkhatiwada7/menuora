"use client";

import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { BUSINESS_TYPES, OnboardingValues } from "./onboarding-schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BusinessFormProps {
  onNext: () => void;
}
export default function BusinessForm({ onNext }: BusinessFormProps) {
  const form = useFormContext<OnboardingValues>();

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex flex-col gap-2 ">
        <h3 className="text-3xl text-center">
          What type of business do you have?
        </h3>
        <Controller
          name="businessType"
          control={form.control}
          render={({ field, fieldState }) => (
            <>
              {fieldState.invalid && (
                <h6 className="text-xs text-red-500">
                  {fieldState.error?.message}
                </h6>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3  gap-2">
                {BUSINESS_TYPES.map((type) => {
                  const isSelected = type === field.value;
                  return (
                    <Button
                      key={type}
                      type="button"
                      variant="outline"
                      onClick={() => field.onChange(type)}
                      className={cn(
                        "border-primary hover:bg-primary hover:text-primary-foreground",
                        isSelected && "bg-primary text-primary-foreground",
                        fieldState.invalid && "border-red-500",
                      )}
                    >
                      <span className="text-xs">{type}</span>
                    </Button>
                  );
                })}
              </div>
            </>
          )}
        />
      </div>
    </div>
  );
}
