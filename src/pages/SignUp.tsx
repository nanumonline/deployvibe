import { useState, Suspense } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Github, ArrowRight, Loader2 } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/utils/supabase/client";
import { Logo } from "@/components/Logo";

function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGitHubLoading, setIsGitHubLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  // 랜딩 페이지에서 넘어온 repo URL 및 리다이렉트 경로 확인
  const next = searchParams.get("next") || "/dashboard";
  const repoParam = searchParams.get("repo");
  const redirectUrl = repoParam
    ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        `/dashboard/new?repo=${repoParam}`
      )}`
    : `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const handleGitHubSignUp = async () => {
    setIsGitHubLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: redirectUrl,
        scopes: "repo", // Private repo 접근을 위해 필수
      },
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: error.message,
      });
      setIsGitHubLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all fields",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Password must be at least 6 characters",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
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
        description: "We sent you a confirmation link to verify your email.",
      });
      // Optionally redirect to login or show success message
      setTimeout(() => {
        navigate("/login" + (searchParams.toString() ? `?${searchParams.toString()}` : ""));
      }, 2000);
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
          Create an account
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Sign up to start deploying your vibe to production.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* GitHub Sign Up Button */}
        <Button
          variant="outline"
          className="w-full h-11 bg-zinc-950 border-zinc-800 hover:bg-zinc-800 hover:text-white transition-all group"
          onClick={handleGitHubSignUp}
          disabled={isGitHubLoading || isLoading}
        >
          {isGitHubLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Github className="mr-2 h-4 w-4 group-hover:text-purple-400 transition-colors" />
          )}
          Continue with GitHub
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
        <form onSubmit={handleEmailSignUp} className="space-y-3">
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
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Password (min. 6 characters)"
              className="bg-zinc-950/50 border-zinc-800 focus-visible:ring-purple-500/50 h-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
                Create Account <ArrowRight className="ml-2 h-4 w-4 opacity-70" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2 text-center text-xs text-zinc-500">
        <p>
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login" + (searchParams.toString() ? `?${searchParams.toString()}` : ""))}
            className="underline hover:text-white transition-colors"
          >
            Sign in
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

export default function SignUpPage() {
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
          <SignUpForm />
        </Suspense>
      </motion.div>
    </div>
  );
}

