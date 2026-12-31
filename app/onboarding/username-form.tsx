"use client";

import React, { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { OnboardingValues } from "./onboarding-schema";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useDebounceCallback } from "@/hooks/useDebouceCallBack";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

interface UsernameFormProps {
  onNext: () => void;
}

export default function UsernameForm({ onNext }: UsernameFormProps) {
  const [isSearching, setIsSearching] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const form = useFormContext<OnboardingValues>();

  // Keeps track of the latest value typed so a slow response for an older
  // value can never overwrite the current result.
  const latestUsernameRef = useRef("");

  const checkUserName = useDebounceCallback(async (username: string) => {
    try {
      setIsSearching(true);

      const { data, error } = await authClient.isUsernameAvailable({
        username,
      });

      // Ignore results for text the user has already changed.
      if (latestUsernameRef.current !== username) return;

      if (error) {
        setIsAvailable(null);
        form.setError("username", {
          type: "manual",
          message: error.message || "Could not verify username",
        });
        return;
      }

      if (data?.available) {
        setIsAvailable(true);
        form.clearErrors("username");
      } else {
        setIsAvailable(false);
        form.setError("username", {
          type: "manual",
          message: "Username is already taken",
        });
      }
    } catch (error) {
      if (latestUsernameRef.current !== username) return;
      setIsAvailable(null);
      toast.error("Something went wrong while checking username!");
    } finally {
      if (latestUsernameRef.current === username) {
        setIsSearching(false);
      }
    }
  }, 3000);

  function handleUsernameAvailability(value: string) {
    const username = value.trim();
    latestUsernameRef.current = username;
    setIsAvailable(null);

    // Let the schema own the "too short" error; don't call the API.
    if (username.length < 3) {
      checkUserName.cancel();
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    checkUserName(username);
  }

  const usernameError = form.formState.errors.username?.message;

  return (
    <div>
      <Controller
        name="username"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="username">Username</FieldLabel>
            <Input
              {...field}
              value={field.value ?? ""}
              id="username"
              aria-invalid={fieldState.invalid}
              onChange={(event) => {
                const value = event.target.value;
                // Write into form state first, then check availability.
                field.onChange(value);
                handleUsernameAvailability(value);
              }}
              placeholder="create a username for your business"
              autoComplete="off"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {/* Status Messages */}
      {isSearching && (
        <p className="text-sm text-red-500 flex gap-1">
          <Spinner /> Checking availability...
        </p>
      )}

      {!isSearching && !usernameError && isAvailable === true && (
        <p className="text-sm text-green-600">Username is available!</p>
      )}
    </div>
  );
}
