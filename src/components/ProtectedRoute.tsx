import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import backend from "@/client/backend";
import { getClerkDemoIdentity } from "@/client/clerkDemoIdentity";
import { isClerkEnabled } from "@/client/clerkConfig";
import { syncClerkDemoUser } from "@/client/demoBackend";
import {
  getFallbackPathForRequiredRole,
  isAccountRole,
  type AccountRole
} from "@/lib/demoAuth";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useUser } from "@clerk/react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: AccountRole;
}

export default function ProtectedRoute(props: ProtectedRouteProps) {
  if (isClerkEnabled) {
    return <ClerkSyncedProtectedRoute {...props} />;
  }

  return <DemoProtectedRoute {...props} />;
}

function ClerkSyncedProtectedRoute(props: ProtectedRouteProps) {
  const { isLoaded, isSignedIn, user } = useUser();
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const identity = getClerkDemoIdentity(user);
    if (!identity) {
      setSyncError('Clerk sign-in succeeded, but no email address was available for the local demo profile.');
      return;
    }

    let cancelled = false;
    setSyncing(true);
    setSyncError(null);

    syncClerkDemoUser(identity).then(({ error }) => {
      if (cancelled) return;

      setSyncError(error?.message ?? null);
      setSyncing(false);
    });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, user]);

  if (!isLoaded || syncing) {
    return <LoadingScreen message={syncing ? "Preparing your profile" : "Checking your account"} />;
  }

  if (syncError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
        <div className="max-w-md rounded-lg border border-destructive/40 bg-destructive/10 p-6">
          <h1 className="text-lg font-semibold text-destructive">Clerk demo profile unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{syncError}</p>
        </div>
      </div>
    );
  }

  return <DemoProtectedRoute {...props} />;
}

function DemoProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [redirect, setRedirect] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    async function checkAuth() {
      try {
        const { data: { user }, error: authError } = await backend.auth.getUser();

        if (authError || !user) {
          setRedirect("/auth/login");
          setLoading(false);
          return;
        }

        if (requiredRole) {
          const { data, error } = await backend
            .from("account_details")
            .select("type")
            .eq("id", user.id)
            .single();

          if (error || !data || !isAccountRole(data.type) || data.type !== requiredRole) {
            setRedirect(getFallbackPathForRequiredRole(requiredRole));
            setLoading(false);
            return;
          }
        }

        setAuthorized(true);
      } catch (err) {
        console.error("Auth check failed", err);
        setRedirect("/auth/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [requiredRole]);

  if (loading) {
    return <LoadingScreen message="Checking your access" />;
  }

  if (redirect) {
    return <Navigate to={redirect} state={{ from: location }} replace />;
  }

  if (!authorized) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
