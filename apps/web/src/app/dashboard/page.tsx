"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { signOut } from "@/lib/auth-api";
import { PageContainer } from "@/components/layouts/page-container";
import { Button } from "@wortweise/ui/components/button";
import { Card, CardContent, CardHeader } from "@wortweise/ui/components/card";

export default function DashboardPage() {
  const router = useRouter();
  const { user, status, refresh } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/sign-in");
    }
  }, [status, router]);

  async function handleSignOut() {
    setErrorMessage("");
    setIsSigningOut(true);

    try {
      await signOut();
      await refresh();
      router.replace("/sign-in");
    } catch {
      setErrorMessage("Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  if (status === "loading") {
    return (
      <PageContainer>
        <p className="text-muted-foreground">Loading your account...</p>
      </PageContainer>
    );
  }

  if (status === "error") {
    return (
      <PageContainer>
        <p role="alert" className="text-destructive">
          Could not load your account. Please refresh the page.
        </p>
      </PageContainer>
    );
  }

  if (!user) {
    return (
      <PageContainer>
        <p className="text-muted-foreground">Redirecting to sign in...</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Welcome, {user.displayName || user.email}
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your German learning space is ready.
          </p>
        </div>

        <Button
          variant="outline"
          type="button"
          disabled={isSigningOut}
          onClick={handleSignOut}
        >
          {isSigningOut ? "Signing out..." : "Sign out"}
        </Button>
      </header>

      {errorMessage && (
        <p className="mb-4 text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}

      <Card>
        <CardHeader>
          <h2 className="font-heading text-lg font-semibold">Dashboard</h2>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Your vocabulary and review activity will appear here.
          </p>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
