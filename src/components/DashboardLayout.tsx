import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { supabase } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          const returnPath = window.location.pathname + window.location.search;
          navigate(`/login?redirect=${encodeURIComponent(returnPath)}`, { replace: true });
          return;
        }

        setAuthenticated(!!session);
      } catch (error) {
        console.error("Auth check failed:", error);
        const returnPath = window.location.pathname + window.location.search;
        navigate(`/login?redirect=${encodeURIComponent(returnPath)}`, { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth state changes
    const {
      data: { subscription },
    } =     supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        const returnPath = window.location.pathname + window.location.search;
        navigate(`/login?redirect=${encodeURIComponent(returnPath)}`, { replace: true });
      } else {
        setAuthenticated(!!session);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex w-full overflow-hidden">
      {/* Sidebar - Fixed 250px width */}
      <div className="w-[250px] flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with user profile and logout */}
        <DashboardHeader />

        {/* Main Content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

