import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Github, Database, Server, Terminal, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { supabase } from "@/utils/supabase/client";

export default function LandingPage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Check if user is already logged in
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };

    checkUser();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleDeploy = async () => {
    if (!repoUrl.trim()) return;

    setLoading(true);

    try {
      // 1. Check if user is logged in
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (currentUser) {
        // 2. User is logged in -> Navigate to wizard with repo URL
        navigate(`/dashboard/new?repo=${encodeURIComponent(repoUrl.trim())}`, { replace: true });
      } else {
        // 3. User not logged in -> Start GitHub OAuth
        const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard/new&repo=${encodeURIComponent(repoUrl.trim())}`;

        const { error } = await supabase.auth.signInWithOAuth({
          provider: "github",
          options: {
            redirectTo,
            scopes: "repo workflow", // Important: Request access to private repos and workflows
          },
        });

        if (error) {
          console.error("OAuth error:", error);
          alert("Failed to start authentication. Please try again.");
        }
      }
    } catch (error) {
      console.error("Deploy error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubLogin = async () => {
    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo,
          scopes: "repo workflow",
        },
      });

      if (error) {
        console.error("OAuth error:", error);
        alert("Failed to start authentication. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white selection:bg-purple-500/30 overflow-hidden">
      
      {/* --- Background Effects --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      {/* --- Header / Nav --- */}
      <header className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
            <Logo size={32} className="w-full h-full" />
          </div>
          <span className="font-bold text-xl tracking-tight">DeployVibe</span>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
          <a href="/docs" className="hover:text-white transition-colors">Docs</a>
        </nav>
        <div className="flex gap-4">
          {user ? (
            <Button
              variant="ghost"
              className="text-zinc-400 hover:text-white"
              onClick={() => navigate("/dashboard")}
            >
              Dashboard
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                className="text-zinc-400 hover:text-white"
                onClick={() => navigate("/login")}
              >
                Sign In
              </Button>
              <Button
                className="bg-white text-black hover:bg-zinc-200 rounded-full px-6"
                onClick={handleGitHubLogin}
                disabled={loading}
              >
                <Github className="w-4 h-4 mr-2" /> Login with GitHub
              </Button>
            </>
          )}
        </div>
      </header>

      {/* --- Hero Section --- */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col items-center text-center">
        
        {/* Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm mb-8"
        >
          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-xs font-medium text-zinc-400">v1.0 Public Beta is Live</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60"
        >
          Your Cursor Prototype<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-purple-600">
            to Production. Instantly.
          </span>
        </motion.h1>

        {/* Subhead */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-12"
        >
          Stop wrestling with CI/CD YAMLs. DeployVibe automates Supabase, Vercel, and GitHub Actions for your AI-generated code in one click.
        </motion.p>

        {/* Input Action Area (The "Wizard" Start) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-xl relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-20 group-hover:opacity-40 blur transition duration-500" />
          <div className="relative flex items-center bg-[#18181B] rounded-xl p-2 border border-zinc-800 shadow-2xl">
            <div className="pl-4 pr-2 text-zinc-500">
              <Github className="w-5 h-5" />
            </div>
            <Input 
              placeholder="Paste your GitHub repository URL..." 
              className="border-none bg-transparent text-lg h-12 focus-visible:ring-0 placeholder:text-zinc-600"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleDeploy();
                }
              }}
            />
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-lg px-8 h-12 disabled:opacity-50"
              onClick={handleDeploy}
              disabled={loading || !repoUrl.trim()}
            >
              {loading ? (
                "Checking..."
              ) : (
                <>
                  Deploy <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
          <p className="text-xs text-zinc-500 mt-3 flex justify-center gap-4">
            <span>Free Tier Available</span>
            <span>•</span>
            <span>No Credit Card Required</span>
          </p>
        </motion.div>

        {/* --- Feature Grid (Floating Cards) --- */}
        <div id="features" className="mt-32 grid md:grid-cols-3 gap-6 text-left w-full">
          <FeatureCard 
            icon={<Database className="w-6 h-6 text-green-400" />}
            title="Auto-Provisioning"
            desc="We create your Supabase project, link API keys, and set up tables automatically."
          />
          <FeatureCard 
            icon={<Server className="w-6 h-6 text-white" />}
            title="Zero-Config Hosting"
            desc="Instant Vercel deployment with domain setup. Framework detection included."
          />
          <FeatureCard 
            icon={<Terminal className="w-6 h-6 text-purple-400" />}
            title="AI Error Fixer"
            desc="Build failed? Our AI reads the logs and pushes a fix commit to your repo."
          />
        </div>
      </main>

      {/* --- Code/Terminal Visual --- */}
      <section id="how-it-works" className="border-t border-zinc-900 bg-zinc-900/30 py-24">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Don't break your Vibe.</h2>
            <p className="text-zinc-400 mb-6">
              You code with AI in Cursor. Let AI handle the boring DevOps stuff too.
              We integrate directly with your workflow via MCP.
            </p>
            <ul className="space-y-3">
              <CheckItem text="Automated .github/workflows generation" />
              <CheckItem text="Environment variable sync (Local ↔ Prod)" />
              <CheckItem text="Rollback protection strategies" />
            </ul>
          </div>
          
          {/* Mock Terminal Window */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090B] shadow-2xl overflow-hidden font-mono text-sm">
            <div className="flex items-center gap-2 px-4 py-3 bg-zinc-900/50 border-b border-zinc-800">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
              <span className="ml-2 text-zinc-500 text-xs">deploy-vibe-cli — v1.0.2</span>
            </div>
            <div className="p-6 space-y-2 text-zinc-300">
              <div className="flex gap-2">
                <span className="text-purple-500">➜</span>
                <span>deploy-vibe start <span className="text-zinc-500">https://github.com/user/my-app</span></span>
              </div>
              <div className="text-zinc-500">Analysing repository structure...</div>
              <div className="text-green-400">✔ Detected Next.js 14 App Router</div>
              <div className="text-green-400">✔ Detected Supabase requirements</div>
              <div className="text-zinc-500">Generating CI/CD pipeline...</div>
              <div className="text-blue-400">➜ Creating .github/workflows/deploy.yml</div>
              <div className="text-blue-400">➜ Linking Vercel Project... Done.</div>
              <div className="mt-4 border-l-2 border-green-500 pl-3">
                <span className="text-green-400 font-bold">SUCCESS</span>
                <br />
                Your app is live at: <span className="underline decoration-zinc-700 underline-offset-4">https://my-app.vercel.app</span>
              </div>
              <div className="flex gap-2 mt-2 animate-pulse">
                <span className="text-purple-500">➜</span>
                <span className="w-2 h-5 bg-zinc-500 block"></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="py-12 border-t border-zinc-900 text-center text-zinc-600 text-sm">
        <p>© 2024 DeployVibe. Built for the AI-native developer.</p>
      </footer>
    </div>
  );
}

// Helper Components
function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/20 hover:bg-zinc-800/40 transition-colors backdrop-blur-sm">
      <div className="mb-4 p-3 rounded-lg bg-zinc-900/50 w-fit border border-zinc-800/50">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-zinc-400 leading-relaxed">{desc}</p>
    </div>
  );
}

function CheckItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-3 text-zinc-300">
      <CheckCircle2 className="w-5 h-5 text-purple-500" />
      {text}
    </li>
  );
}

