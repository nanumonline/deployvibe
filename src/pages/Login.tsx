import { useState, useEffect, Suspense } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Github, Mail, ArrowRight, Loader2, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/utils/supabase/client";
import { Logo } from "@/components/Logo";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGitHubLoading, setIsGitHubLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  // 현재 로그인된 사용자 확인
  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    checkUser();
  }, []);

  // 랜딩 페이지에서 넘어온 repo URL 및 리다이렉트 경로 확인
  // redirect 파라미터 (보호된 페이지 접근 시) 또는 next 파라미터 (랜딩 페이지에서) 우선순위
  const redirectParam = searchParams.get("redirect");
  const nextParam = searchParams.get("next");
  const next = redirectParam || nextParam || "/dashboard";
  const repoParam = searchParams.get("repo");
  const redirectUrl = repoParam
    ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        `/dashboard/new?repo=${repoParam}`
      )}`
    : `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const handleGitHubLogin = async () => {
    setIsGitHubLoading(true);
    
    // 기존 세션이 있으면 먼저 로그아웃 (다른 계정으로 전환 가능하도록)
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await supabase.auth.signOut();
    }
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: redirectUrl,
        scopes: "repo workflow", // Private repo 및 workflow 접근을 위해 필수
        // GitHub에서 계정 선택 화면 표시 (다른 계정으로 전환 가능)
        queryParams: {
          prompt: "select_account", // GitHub OAuth에서 계정 선택 옵션
        },
      },
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message,
      });
      setIsGitHubLoading(false);
    }
    // 성공하면 GitHub OAuth 페이지로 리다이렉트되므로 여기서 로딩 상태는 유지
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } else {
      toast({
        title: "Check your email",
        description: "We sent you a magic link to sign in.",
      });
    }
    setIsLoading(false);
  };

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/50 backdrop-blur-xl shadow-2xl">
      <CardHeader className="space-y-1 text-center">
        <Link to="/" className="flex justify-center mb-4 hover:opacity-80 transition-opacity">
          <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer">
            <Logo size={48} className="w-full h-full" />
          </div>
        </Link>
        <CardTitle className="text-2xl font-bold tracking-tight text-white">
          Welcome back
        </CardTitle>
        <CardDescription className="text-zinc-400">
          {currentUser
            ? `Currently logged in as ${currentUser.email || currentUser.user_metadata?.user_name || "User"}. You can switch to a different account.`
            : "Sign in to deploy your vibe to production."}
        </CardDescription>
      </CardHeader>
      {currentUser && (
        <div className="px-6 pb-4">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-xs text-yellow-500">
            <p className="font-medium mb-1">💡 Switch Account</p>
            <p>To use a different GitHub account or login method, click the button below to start fresh.</p>
          </div>
        </div>
      )}
      <CardContent className="space-y-4">
        {/* GitHub Login Button */}
        <Button
          variant="outline"
          className="w-full h-11 bg-zinc-950 border-zinc-800 hover:bg-zinc-800 hover:text-white transition-all group"
          onClick={handleGitHubLogin}
          disabled={isGitHubLoading || isLoading}
        >
          {isGitHubLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Github className="mr-2 h-4 w-4 group-hover:text-purple-400 transition-colors" />
          )}
          {currentUser ? "Switch GitHub Account" : "Continue with GitHub"}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0f0f11] px-2 text-zinc-500">Or via email</span>
          </div>
        </div>

        {/* Email Form */}
        <form onSubmit={handleEmailLogin} className="space-y-3">
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="name@example.com"
              className="bg-zinc-950/50 border-zinc-800 focus-visible:ring-purple-500/50 h-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || isGitHubLoading}
            />
          </div>
          <Button
            type="submit"
            className="w-full h-10 bg-white text-black hover:bg-zinc-200"
            disabled={isLoading || isGitHubLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <>
                Send Magic Link <ArrowRight className="ml-2 h-4 w-4 opacity-70" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2 text-center text-xs text-zinc-500">
        <p>
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/signup" + (searchParams.toString() ? `?${searchParams.toString()}` : ""))}
            className="underline hover:text-white transition-colors"
          >
            Sign up
          </button>
        </p>
        <p>
          By clicking continue, you agree to our{" "}
          <Link to="/terms" className="underline hover:text-white transition-colors">Terms of Service</Link> and{" "}
          <Link to="/privacy" className="underline hover:text-white transition-colors">Privacy Policy</Link>.
        </p>
      </CardFooter>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#09090B] relative overflow-hidden px-4">
      {/* Background Effects (Consistent with Landing) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[120px]" />
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 w-full max-w-md"
      >
        <Suspense fallback={<div className="text-zinc-500 text-center">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </motion.div>
    </div>
  );
}

