import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Terminal, AlertCircle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { analyzeGitHubRepo, type GitHubRepoAnalysis } from "@/utils/github/analyze";

interface AnalysisResult {
  repo: any;
  analysis: any;
}

interface RepoAnalyzerProps {
  repoUrl: string;
  onComplete: (data: AnalysisResult) => void;
}

export function RepoAnalyzer({ repoUrl, onComplete }: RepoAnalyzerProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "analyzing" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const addLog = (msg: string) => setLogs((prev) => [...prev, msg]);

  useEffect(() => {
    if (!repoUrl) return;

    const analyze = async () => {
      setStatus("analyzing");
      setLogs([]); // 초기화

      // 가짜 로그 애니메이션 (UX용)
      addLog(`Connecting to GitHub API...`);
      await new Promise((r) => setTimeout(r, 600));
      addLog(`Fetching repository metadata for ${repoUrl}...`);

      try {
        // 실제 GitHub 분석 API 호출
        const data = await analyzeGitHubRepo(repoUrl);

        if (!data.success || !data.repo || !data.analysis) {
          throw new Error(data.error || "Analysis failed");
        }

        addLog(`✔ Repository found: ${data.repo.full_name}`);
        await new Promise((r) => setTimeout(r, 500));
        addLog(`Scanning file structure...`);
        await new Promise((r) => setTimeout(r, 800));

        if (data.analysis.framework !== "unknown") {
          addLog(`✔ Detected Framework: ${data.analysis.framework}`);
          if (data.analysis.buildCommand) {
            addLog(`✔ Suggested Build Command: ${data.analysis.buildCommand}`);
          }
          if (data.analysis.outputDir) {
            addLog(`✔ Output Directory: ${data.analysis.outputDir}`);
          }
        } else {
          addLog(`⚠ Could not auto-detect framework. Manual config required.`);
        }

        setStatus("success");
        setTimeout(() => {
          onComplete({
            repo: data.repo,
            analysis: data.analysis,
          });
        }, 1000); // 1초 뒤 다음 단계로 자동 전환
      } catch (err: any) {
        setStatus("error");
        setErrorMsg(err.message || "An unexpected error occurred");
        addLog(`❌ Error: ${err.message || "Analysis failed"}`);
      }
    };

    analyze();
  }, [repoUrl, onComplete]);

  return (
    <Card className="w-full max-w-2xl bg-[#09090B] border-zinc-800 p-0 overflow-hidden shadow-2xl">
      {/* Terminal Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border-b border-zinc-800">
        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
        <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
        <span className="ml-2 text-zinc-500 text-xs font-mono">
          deploy-vibe-scanner — bash
        </span>
      </div>

      {/* Terminal Body */}
      <div className="p-6 min-h-[300px] font-mono text-sm space-y-2">
        {logs.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2 text-zinc-300"
          >
            <span className="text-purple-500 shrink-0">➜</span>
            <span
              className={
                log.includes("Error") || log.includes("❌")
                  ? "text-red-400"
                  : log.includes("✔")
                  ? "text-green-400"
                  : log.includes("⚠")
                  ? "text-yellow-400"
                  : ""
              }
            >
              {log}
            </span>
          </motion.div>
        ))}

        {status === "analyzing" && (
          <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-2 h-5 bg-purple-500 ml-5"
          />
        )}

        {status === "error" && (
          <div className="mt-6 p-4 bg-red-900/10 border border-red-900/30 rounded-lg flex items-center gap-3">
            <AlertCircle className="text-red-500 w-5 h-5 shrink-0" />
            <div className="text-red-200 flex-1">
              <p className="font-semibold">Analysis Failed</p>
              <p className="text-xs opacity-70">
                {errorMsg || "Check the URL or your GitHub permissions."}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="ml-auto border-red-900/50 hover:bg-red-900/20 text-red-200"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        )}

        {status === "success" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-green-900/10 border border-green-900/30 rounded-lg flex items-center gap-3"
          >
            <CheckCircle2 className="text-green-500 w-5 h-5 shrink-0" />
            <div className="text-green-200 flex-1">
              <p className="font-semibold">Analysis Complete</p>
              <p className="text-xs opacity-70">Repository analyzed successfully.</p>
            </div>
          </motion.div>
        )}
      </div>
    </Card>
  );
}

