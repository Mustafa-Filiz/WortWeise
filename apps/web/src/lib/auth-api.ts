import { apiFetch, apiUrl } from "@/lib/api-client";

export type AuthMode = "sign-in" | "sign-up";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  nativeLanguage: string;
};

type SignInInput = {
  email: string;
  password: string;
};

type SignUpInput = SignInInput & {
  displayName?: string;
};

export function signIn(input: SignInInput): Promise<AuthUser> {
  return apiFetch<AuthUser>("api/auth/sign-in", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function signUp(input: SignUpInput): Promise<AuthUser> {
  return apiFetch<AuthUser>("api/auth/sign-up", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getCurrentUser(): Promise<AuthUser> {
  return apiFetch<AuthUser>("api/auth/me");
}

export function signOut(): Promise<void> {
  return apiFetch<void>("api/auth/sign-out", {
    method: "POST",
  });
}

export const googleLoginUrl = apiUrl("api/auth/oidc/google/login");
