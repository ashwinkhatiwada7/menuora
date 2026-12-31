"use client";

import Image from "next/image";
import { Button } from "./ui/button";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
} from "./ui/card";
import { Input } from "./ui/input";
import z from "zod";
import { Field, FieldError, FieldLabel } from "./ui/field";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "./ui/spinner";

const loginSchema = z.object({
  email: z.email("Invalid Email"),
  password: z.string().trim().min(1, "Password is required"),
});

type loginFormType = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<loginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  async function onSubmit(value: loginFormType) {
    setIsLoading(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: value.email, // required, The email address of the user.
        password: value.password, // required, The password of the user. It should be at least 8 characters long and max 128 by default.
        rememberMe: true, // If false, the user will be signed out when the browser is closed. (optional) (default: true)
      });

      if (error) {
        toast.error(error.message);
        form.reset();
      }
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Something Went Wrong");
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen">
      {/* Left Gradient Box: Hidden on mobile, stretches/shrinks on md+ screens */}
      <div
        style={{
          background: "linear-gradient(to right, #3b82f6, #8b5cf6)",
        }}
        className="hidden md:flex md:flex-1 md:min-w-0 items-center justify-center p-8 text-white"
      >
        hi
      </div>

      {/* Right Form Column: Full width on mobile, fixed 450px width on desktop */}
      <div className="w-full md:w-150 md:shrink-0 flex flex-col justify-center gap-6 p-2 sm:p-8 ">
        <div className="flex flex-col items-center justify-center text-center">
          <h2 className="text-4xl font-bold">Menuora</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Create your restaurant or cafe menu attractive
          </p>
        </div>

        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Login to your account</CardTitle>
            <CardDescription>
              Enter your email below to login to your account
            </CardDescription>
            <CardAction>
              <Button variant="link">Sign Up</Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          {...field}
                          id="email"
                          type="email"
                          aria-invalid={fieldState.invalid}
                          placeholder="youremail@gmail.com"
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
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button
              onClick={form.handleSubmit(onSubmit)}
              type="button"
              className="w-full"
            >
              {isLoading ? (
                <span className="flex">
                  <Spinner /> <span>Logining...</span>
                </span>
              ) : (
                "Login"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
