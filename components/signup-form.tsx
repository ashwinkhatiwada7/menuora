"use client";
import React, { useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Controller, useForm } from "react-hook-form";
import { Button } from "./ui/button";
import { Field, FieldLabel, FieldError } from "./ui/field";
import { Input } from "./ui/input";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Spinner } from "./ui/spinner";
import { useRouter } from "next/navigation";

const sigupSchema = z
  .object({
    fullname: z
      .string()
      .trim()
      .min(1, "FullName is required")
      .max(30, "FullName must be maximum upto 30 character"),
    email: z.email(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(15, { message: "Password must be at most 15 characters long" })
      .regex(/^(?=.*[A-Z])(?=.*\d).{8,15}$/, {
        message:
          "Password must be 8-15 characters and include at least one uppercase letter and one number",
      }),
    confirmPassword: z.string().trim().min(1, "Confirm Password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password donot match",
    path: ["confirmPassword"],
  });

type signupSchemaType = z.infer<typeof sigupSchema>;
export default function SignupForm() {
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  const form = useForm<signupSchemaType>({
    resolver: zodResolver(sigupSchema),
    defaultValues: {
      fullname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    reValidateMode: "onChange",
  });

  async function hanldeSignup(value: signupSchemaType) {
    setIsCreating(true);
    try {
      const { data, error } = await authClient.signUp.email({
        name: value.fullname, // required, The name of the user.
        email: value.email, // required, The email address of the user.
        password: value.password, // required, The password of the user. It should be at least 8 characters long and max 128 by default.
      });

      if (error) {
        console.log(error);
        form.reset();
        const { message } = error;
        toast.error(message);
      }
      router.refresh();
      form.reset();
    } catch (error) {
      toast.error("Something went wrong! Please try later");
    } finally {
      setIsCreating(false);
    }
  }
  return (
    <div>
      <div className="flex flex-col items-center justify-center text-center">
        <h2 className="text-4xl font-bold">Menuora</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Create your restaurant or cafe menu attractive
        </p>
      </div>

      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>Enter your details</CardDescription>
          <CardAction>
            <Button variant="link">Sign in</Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(hanldeSignup)}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Controller
                  name="fullname"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="fullname">FullName</FieldLabel>
                      <Input
                        {...field}
                        id="fullname"
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your fullname"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <div className="grid gap-2">
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="email">email</FieldLabel>
                      <Input
                        {...field}
                        id="fullname"
                        type="email"
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your email"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <div className="grid gap-2">
                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <Input
                        {...field}
                        id="password"
                        type="password"
                        aria-invalid={fieldState.invalid}
                        placeholder="your password"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <div className="grid gap-2">
                <Controller
                  name="confirmPassword"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="confirmPassword">
                        Confirm Password
                      </FieldLabel>
                      <Input
                        {...field}
                        id="confirmPassword"
                        type="password"
                        aria-invalid={fieldState.invalid}
                        placeholder="confirm password"
                        autoComplete="off"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button
            onClick={form.handleSubmit(hanldeSignup)}
            disabled={isCreating}
            className="w-full"
          >
            {isCreating ? <Spinner /> : "Signup"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
