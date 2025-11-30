import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/utils/supabase/client";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * OAuth 콜백 처리 페이지
 * 
 * Supabase OAuth 로그인 후 리다이렉트를 처리합니다.
 * URL 파라미터로 전달된 `next` 경로와 `repo` URL을 처리합니다.
 */
export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    let mounted = true;

    // 리다이렉트 경로 계산 헬퍼 함수
    const getRedirectPath = () => {
      // redirect 파라미터 (보호된 페이지 접근 시) 또는 next 파라미터 (랜딩 페이지에서) 우선순위
      const redirectParam = searchParams.get("redirect");
      let nextPath = redirectParam || searchParams.get("next") || "/dashboard";
      
      // next 경로 디코딩 (encodeURIComponent로 인코딩되어 있을 수 있음)
      try {
        nextPath = decodeURIComponent(nextPath);
      } catch (e) {
        // 디코딩 실패 시 원본 사용
        console.warn("Failed to decode next path:", e);
      }
      
      // next 경로에 이미 repo 파라미터가 포함되어 있을 수 있음 (예: /dashboard/new?repo=...)
      // 또는 별도로 repo 파라미터가 전달될 수 있음
      let finalPath = nextPath;
      const repoParam = searchParams.get("repo");
      
      if (repoParam) {
        try {
          // 상대 경로인 경우 window.location.origin과 결합
          const baseUrl = nextPath.startsWith("/")
            ? window.location.origin
            : window.location.origin + "/";
          
          const url = new URL(nextPath, baseUrl);
          
          // repo 파라미터가 이미 있는지 확인하고, 없으면 추가
          if (!url.searchParams.has("repo")) {
            url.searchParams.set("repo", repoParam);
          }
          
          // pathname + search (origin 제외)
          finalPath = url.pathname + url.search;
        } catch (e) {
          // URL 파싱 실패 시 간단한 쿼리 파라미터 추가
          console.warn("Failed to parse URL, using simple query param:", e);
          const separator = nextPath.includes("?") ? "&" : "?";
          finalPath = `${nextPath}${separator}repo=${encodeURIComponent(repoParam)}`;
        }
      }

      return finalPath;
    };

    // GitHub 로그인인 경우 provider_token 검증 함수
    const verifyProviderToken = async (session: any): Promise<boolean> => {
      const provider = session?.user?.app_metadata?.provider;
      
      // GitHub 로그인인 경우에만 provider_token 확인
      if (provider === "github") {
        if (session?.provider_token) {
          console.log("✅ GitHub provider_token found in session");
          return true;
        }
        
        console.warn("⚠️ GitHub provider_token not found in session. Attempting to refresh...");
        
        // 세션 갱신 시도
        try {
          const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
          
          if (refreshedSession?.provider_token) {
            console.log("✅ GitHub provider_token retrieved after refresh");
            return true;
          }
          
          if (refreshError) {
            console.error("❌ Session refresh failed:", refreshError);
          } else {
            console.warn("⚠️ Session refreshed but provider_token still missing");
          }
        } catch (error) {
          console.error("❌ Error refreshing session:", error);
        }
        
        return false;
      }
      
      // 이메일 로그인인 경우는 정상 (provider_token 불필요)
      return true;
    };

    // 즉시 세션 확인 (이미 로그인된 경우)
    const checkInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && mounted) {
          // GitHub 로그인인 경우 토큰 검증
          const provider = session.user?.app_metadata?.provider;
          if (provider === "github") {
            const hasToken = await verifyProviderToken(session);
            if (!hasToken) {
              console.warn("⚠️ Initial session check: GitHub token missing");
              // 토큰이 없으면 OAuth 콜백을 기다림 (아직 처리 중일 수 있음)
              return;
            }
          }
          
          // 이미 세션이 있으면 바로 리다이렉트
          const finalPath = getRedirectPath();
          setStatus("success");
          setTimeout(() => {
            if (mounted) {
              navigate(finalPath, { replace: true });
            }
          }, 500);
        }
      } catch (err) {
        console.error("Failed to check initial session:", err);
      }
    };

    // 초기 세션 확인
    checkInitialSession();

    // Supabase가 OAuth 콜백을 처리하면 onAuthStateChange가 트리거됨
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      try {
        // SIGNED_IN 이벤트는 OAuth 로그인 성공 시 발생
        if (event === "SIGNED_IN" && session) {
          const provider = session.user?.app_metadata?.provider;
          
          // GitHub 로그인인 경우 provider_token 검증
          if (provider === "github") {
            const hasToken = await verifyProviderToken(session);
            
            if (!hasToken) {
              console.warn("⚠️ GitHub token verification failed. Waiting before redirect...");
              
              // 추가 대기 후 다시 확인 (Supabase가 토큰을 저장하는 데 시간이 걸릴 수 있음)
              await new Promise(resolve => setTimeout(resolve, 2000));
              
              const { data: { session: latestSession } } = await supabase.auth.getSession();
              
              if (!latestSession?.provider_token) {
                console.error("❌ GitHub provider_token still missing after wait");
                setStatus("error");
                setError(
                  "GitHub token not found. This may happen when switching accounts. " +
                  "Please log out and sign in again with GitHub."
                );
                setTimeout(() => {
                  if (mounted) {
                    navigate("/login", { replace: true });
                  }
                }, 5000);
                return;
              }
              
              console.log("✅ GitHub provider_token found after additional wait");
            }
          }
          
          setStatus("success");

          const finalPath = getRedirectPath();

          // 짧은 딜레이 후 리다이렉트 (UX 개선)
          setTimeout(() => {
            if (mounted) {
              navigate(finalPath, { replace: true });
            }
          }, 1000);
        } else if (event === "SIGNED_OUT") {
          // 로그아웃된 경우
          setStatus("error");
          setError("You have been signed out.");
          setTimeout(() => {
            if (mounted) {
              navigate("/login", { replace: true });
            }
          }, 3000);
        } else if (event === "TOKEN_REFRESHED") {
          // 토큰 갱신 성공
          console.log("Token refreshed successfully");
        }
      } catch (err) {
        console.error("Auth state change error:", err);
        if (mounted) {
          setStatus("error");
          setError(err instanceof Error ? err.message : "Authentication failed");
          setTimeout(() => {
            if (mounted) {
              navigate("/login", { replace: true });
            }
          }, 3000);
        }
      }
    });

    // 추가 안전장치: 일정 시간 후에도 세션이 없으면 에러 처리
    const timeoutId = setTimeout(async () => {
      if (mounted) {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setStatus("error");
          setError("Authentication timed out. Please try again.");
          setTimeout(() => {
            if (mounted) {
              navigate("/login", { replace: true });
            }
          }, 3000);
        }
      }
    }, 10000); // 10초 타임아웃

    return () => {
      mounted = false;
      subscription.unsubscribe();
      clearTimeout(timeoutId);
    };
  }, [navigate, searchParams]);

  if (status === "error") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#09090B]">
        <div className="flex flex-col items-center gap-4 text-center max-w-md px-4">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <div className="text-red-500 text-lg font-semibold">Authentication Error</div>
          <p className="text-zinc-400">{error || "An error occurred during authentication."}</p>
          <p className="text-zinc-500 text-sm">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#09090B]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-zinc-400 text-lg font-medium">Authentication successful!</p>
          <p className="text-zinc-500 text-sm">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  // Loading state
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#09090B]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        <div className="text-center">
          <p className="text-zinc-400 font-medium">Completing authentication...</p>
          <p className="text-zinc-500 text-sm mt-2">Please wait while we set up your workspace.</p>
        </div>
      </div>
    </div>
  );
}

