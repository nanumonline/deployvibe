import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Handle the OAuth callback
        const { data, error: authError } = await supabase.auth.getSession();

        if (authError) {
          throw authError;
        }

        if (!data.session) {
          throw new Error("No session found");
        }

        // Get redirect parameters
        const nextPath = searchParams.get("next") || "/dashboard";
        const repoUrl = searchParams.get("repo");

        // Navigate to the target page with repo URL if provided
        if (repoUrl) {
          navigate(`${nextPath}?repo=${encodeURIComponent(repoUrl)}`, { replace: true });
        } else {
          navigate(nextPath, { replace: true });
        }
      } catch (err) {
        console.error("Auth callback error:", err);
        setError(err instanceof Error ? err.message : "Authentication failed");
        // Redirect to landing page after 3 seconds
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 3000);
      }
    };

    handleAuthCallback();
  }, [navigate, searchParams]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#09090B]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="text-red-500 text-lg font-semibold">Authentication Error</div>
          <p className="text-zinc-400 max-w-md">{error}</p>
          <p className="text-zinc-500 text-sm">Redirecting to home page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#09090B]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        <p className="text-zinc-400">Completing authentication...</p>
      </div>
    </div>
  );
}

