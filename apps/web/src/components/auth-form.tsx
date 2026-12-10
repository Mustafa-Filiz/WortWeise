"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { ApiError } from "@/lib/api-client";
import { googleLoginUrl, signIn, signUp } from "@/lib/auth-api";
import { Button } from "@wortweise/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
} from "@wortweise/ui/components/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
};

type Feedback = {
  type: "success" | "error";
  message: string;
};

function createAuthSchema(mode: AuthMode) {
  return z
    .object({
      displayName: z
        .string()
        .trim()
        .max(100, "Name must be 100 characters or fewer.")
        .optional(),
      email: z
        .email("Enter a valid email address.")
        .trim()
        .min(1, "Enter your email address.")
        .max(320, "Email must be 320 characters or fewer."),
      password: z
        .string()
        .min(1, "Enter your password.")
        .max(128, "Password must be 128 characters or fewer."),
    })
    .superRefine((values, context) => {
      if (mode === "sign-up" && values.password.length < 12) {
        context.addIssue({
          code: "custom",
          path: ["password"],
          message: "Password must be at least 12 characters.",
        });
      }
    });
}

type AuthFormValues = z.infer<ReturnType<typeof createAuthSchema>>;

export function AuthForm({ mode }: AuthFormProps) {
  const isSignUp = mode === "sign-up";
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const schema = useMemo(() => createAuthSchema(mode), [mode]);

  const router = useRouter();
  const { refresh } = useAuth();

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
    },
  });

  async function handleSubmit(values: AuthFormValues) {
    setFeedback(null);

    try {
      if (isSignUp) {
        const name = values.displayName?.trim();

        await signUp({
          email: values.email,
          password: values.password,
          ...(name ? { displayName: name } : {}),
        });

        setFeedback({
          type: "success",
          message: "Your account has been created. You are now signed in.",
        });
      } else {
        await signIn({
          email: values.email,
          password: values.password,
        });

        setFeedback({
          type: "success",
          message: "You are signed in.",
        });
      }

      const user = await refresh();

      if (!user) {
        throw new Error("Your session could not be loaded. Please try again.");
      }

      router.replace("/dashboard");
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof ApiError
            ? error.message
            : "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center bg-background px-6 py-20 text-foreground sm:px-8 sm:py-24">
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-5 sm:px-8">
        <Link className="font-heading text-lg font-semibold" href="/">
          WortWeise
        </Link>

        <ThemeToggle />
      </header>

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <h1 className="font-heading text-2xl font-semibold">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>

          <CardDescription>
            {isSignUp
              ? "Create an account to start learning German vocabulary."
              : "Sign in to continue learning German vocabulary."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            className="grid gap-4"
            noValidate
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            {isSignUp && (
              <Controller
                control={form.control}
                name="displayName"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      autoComplete="name"
                      maxLength={100}
                      disabled={form.formState.isSubmitting}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            )}

            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    disabled={form.formState.isSubmitting}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="password"
                    autoComplete={
                      isSignUp ? "new-password" : "current-password"
                    }
                    maxLength={128}
                    disabled={form.formState.isSubmitting}
                    aria-invalid={fieldState.invalid}
                  />
                  {isSignUp && (
                    <p className="text-xs text-muted-foreground">
                      Use at least 12 characters.
                    </p>
                  )}
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Button
              className="w-full"
              type="submit"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? "Please wait..."
                : isSignUp
                  ? "Create account"
                  : "Sign in"}
            </Button>
          </form>

          {feedback && (
            <p
              className={`mt-4 text-center text-sm ${
                feedback.type === "error"
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </p>
          )}

          <div className="my-6 flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">OR</span>
            <Separator className="flex-1" />
          </div>

          <a
            className="inline-flex h-10 w-full items-center justify-center rounded-4xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href={googleLoginUrl}
          >
            Continue with Google
          </a>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isSignUp ? "Already have an account?" : "New to WortWeise?"}{" "}
            <Link
              className="font-medium text-foreground underline-offset-4 hover:underline"
              href={isSignUp ? "/sign-in" : "/sign-up"}
            >
              {isSignUp ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
