import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, LogIn } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/use-auth";

interface ProtectedRouteProps {
  children: ReactNode;
  message?: string;
}

export default function ProtectedRoute({
  children,
  message = "Sign in with Internet Identity to access this feature.",
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div
          className="w-full max-w-sm space-y-4"
          data-ocid="protected.loading_state"
        >
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
          <Skeleton className="h-4 w-1/2 mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div
          className="w-full max-w-sm text-center space-y-6 bg-card border border-border rounded-2xl p-8"
          data-ocid="protected.login_prompt"
        >
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-accent" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Sign In Required
            </h2>
            <p className="text-muted-foreground text-sm">{message}</p>
          </div>
          <Button
            onClick={() => login()}
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
            data-ocid="protected.login_button"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Sign In with Internet Identity
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
