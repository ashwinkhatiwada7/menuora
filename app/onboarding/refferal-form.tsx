"use client";

import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { OnboardingValues, REFERRAL_SOURCES } from "./onboarding-schema";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { Heading6 } from "lucide-react";

interface RefferalFormProps {
  onNext: () => void;
}
export default function RefferalForm({ onNext }: RefferalFormProps) {
  const form = useFormContext<OnboardingValues>();

  function handleClick() {}
  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex flex-col gap-2 max-w-md">
        <h3 className="text-3xl">How did you heat about us?</h3>
        <Controller
          name="referralSource"
          control={form.control}
          render={({ field, fieldState }) => (
            <>
              {fieldState.invalid && (
                <h6 className="text-xs text-red-500">
                  {fieldState.error?.message}
                </h6>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3  gap-2">
                {REFERRAL_SOURCES.map((source) => {
                  const isSelected = source === field.value;
                  return (
                    <Button
                      key={source}
                      type="button"
                      variant="outline"
                      onClick={() => field.onChange(source)}
                      className={cn(
                        "border-primary hover:bg-primary hover:text-primary-foreground",
                        isSelected && "bg-primary text-primary-foreground",
                        fieldState.invalid && "border-red-500",
                      )}
                    >
                      <span className="text-xs">{source}</span>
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
