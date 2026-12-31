"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm, Controller } from "react-hook-form";
import z from "zod";
import { Field, FieldDescription, FieldError, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
// 1. Define the Zod schema
const usernameSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(/^[a-z]+$/, "Username must contain only lowercase letters (a-z)"),
});

type UsernameFormValues = z.infer<typeof usernameSchema>;
// 2. Initialize React Hook Form with zodResolver
export default function OnBoardingForm() {
  const form = useForm<UsernameFormValues>({
    resolver: zodResolver(usernameSchema),
    defaultValues: {
      username: "",
    },
  });

  async function onSubmit(value: UsernameFormValues) {}
  return (
    <div className=" w-full max-w-7xl mx-auto">
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-sm">
        <div>
          <Controller
            name="username"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>Username</FieldLabel>
                <FieldDescription>
                  Create a username for your business
                </FieldDescription>
                <Input
                  type="text"
                  placeholder="enter your username"
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <Button>Continue</Button>
      </form>
    </div>
  );
}
