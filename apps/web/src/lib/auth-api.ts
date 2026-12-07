import { apiFetch, apiUrl } from "@/lib/api-client";

export type AuthMode = "sign-in" | "sign-up";

type SignInInput = {
  email: string;
  password: string;
};

type SignUpInput = SignInInput & {
  displayName?: string;
};

export function signIn(input: SignInInput): Promise<unknown> {
  return apiFetch("api/auth/sign-in", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function signUp(input: SignUpInput): Promise<unknown> {
  return apiFetch("api/auth/sign-up", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export const googleLoginUrl = apiUrl("api/auth/oidc/google/login");
