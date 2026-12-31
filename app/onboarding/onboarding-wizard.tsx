"use client";
import React, { useState } from "react";
import { onboardingSchema, OnboardingValues } from "./onboarding-schema";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import RefferalForm from "./refferal-form";
import { Button } from "@/components/ui/button";
import BusinessForm from "./business-form";
import UsernameForm from "./username-form";
import { ApiResponse } from "@/types/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import api, { isApiError } from "@/lib/axios";
const STEP_FIELDS: (keyof OnboardingValues)[][] = [
  ["referralSource"],
  ["businessType"],
  ["username"],
];

export default function OnBoardingWizard() {
  const [step, setStep] = useState<number>(0);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      referralSource: "",
      businessType: "",
      username: "",
    },
    mode: "onChange",
  });

  async function handleBack() {
    setStep((prev) => prev - 1);
  }
  async function handleNext() {
    const isStepValid = await form.trigger(STEP_FIELDS[step], {
      shouldFocus: true,
    });
    if (isStepValid) {
      setStep((prev) => prev + 1);
    }
  }
  async function completeOnBoarding(values: OnboardingValues) {
    setIsLoading(true);
    try {
      const res = await api.post<ApiResponse>("/api/onboarding", values);

      if (res.status === 200) {
        router.push("/dashboard");
      }
    } catch (error: any) {
      if (isApiError(error)) {
        toast.error(error.message);
      } else {
        toast.error(error?.message || "Something Went Wrong");
      }
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="w-full max-w-4xl mx-auto">
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(completeOnBoarding)}
          className=" flex flex-col gap-2"
        >
          <div className=" text-center">Step {step + 1} of 3</div>
          {step === 0 && <RefferalForm onNext={() => setStep(2)} />}
          {step === 1 && <BusinessForm onNext={() => setStep(3)} />}
          {step === 2 && <UsernameForm onNext={() => setStep(3)} />}
          <div className=" mt-4 w-full flex flex-row justify-between">
            {step > 0 ? (
              <Button
                disabled={isLoading}
                onClick={handleBack}
                type="button"
                variant="outline"
              >
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < STEP_FIELDS.length - 1 ? (
              <Button
                disabled={isLoading}
                onClick={handleNext}
                type="button"
                variant="outline"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={form.handleSubmit(completeOnBoarding)}
                type="button"
                variant="default"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner /> Initializing
                  </>
                ) : (
                  "Complete Setup"
                )}
              </Button>
            )}
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
