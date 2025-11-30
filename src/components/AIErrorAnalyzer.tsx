"use client";

import { useState } from "react";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, X, Zap, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { QuickFixDialog } from "@/components/QuickFixDialog";
import { detectMissingEnvironmentVariable } from "@/utils/github/quick-fix";

interface AIErrorAnalyzerProps {
  errorMessage: string;
  projectId?: string;
  runId?: string | number;
  context?: {
    framework?: string;
    deployTarget?: string;
    repositoryUrl?: string;
  };
}

interface AIAnalysisResult {
  analysis: string;
  suggestions: string[];
  fixSteps: string[];
}

export function AIErrorAnalyzer({
  errorMessage,
  projectId,
  runId,
  context,
}: AIErrorAnalyzerProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quickFixOpen, setQuickFixOpen] = useState(false);
  
  // Repository 정보 추출
  const repositoryUrl = context?.repositoryUrl;
  const [owner, repo] = repositoryUrl
    ? repositoryUrl.replace("https://github.com/", "").split("/")
    : ["", ""];

  const handleAnalyze = async () => {
    setOpen(true);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 세션 토큰 가져오기
      const { supabase } = await import("@/utils/supabase/client");
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Please log in to use AI error analysis.");
        setLoading(false);
        return;
      }

      // API 서버 호출
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
      const response = await fetch(`${apiUrl}/ai/analyze-error`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          errorMessage,
          projectId,
          runId: runId?.toString(),
          context,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze error");
      }

      const data = await response.json();
      
      // 응답이 성공이지만 분석 결과에 에러가 포함된 경우
      if (data.success && data.analysis) {
        setResult({
          analysis: data.analysis,
          suggestions: data.suggestions || [],
          fixSteps: data.fixSteps || [],
        });
      } else if (data.success === false) {
        throw new Error(data.error || "Failed to analyze error");
      } else {
        setResult(data);
      }
    } catch (err: any) {
      console.error("AI Analysis Error:", err);
      
      // 네트워크 에러 또는 연결 실패
      if (err.message?.includes("Failed to fetch") || err.message?.includes("NetworkError") || err.name === "TypeError") {
        setError(
          "API 서버에 연결할 수 없습니다.\n\n" +
          "AI 에러 분석 기능을 사용하려면 API 서버가 실행 중이어야 합니다.\n\n" +
          "해결 방법:\n" +
          "1. 터미널에서 다음 명령어 실행:\n" +
          "   npm run dev:all\n\n" +
          "2. 또는 API 서버만 실행:\n" +
          "   cd api && npm run dev\n\n" +
          "3. API 서버가 http://localhost:3000 에서 실행되는지 확인하세요."
        );
      } else {
        setError(err.message || "Failed to analyze error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleAnalyze}
        variant="outline"
        size="sm"
        className="gap-2 border-purple-500/50 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300"
      >
        <Sparkles className="w-4 h-4" />
        Get AI Fix Suggestions
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              AI Error Analysis
            </DialogTitle>
            <DialogDescription>
              AI-powered error analysis and fix suggestions
            </DialogDescription>
          </DialogHeader>

          <div 
            className="flex-1 overflow-y-auto px-6 min-h-0"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#3f3f46 #09090b'
            }}
          >
            <div className="space-y-6 pb-4">
              {/* Loading State */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-4" />
                  <p className="text-zinc-400">Analyzing error with AI...</p>
                  <p className="text-xs text-zinc-500 mt-2">This may take a few seconds</p>
                </div>
              )}

              {/* Error State */}
              {error && !loading && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-red-300 font-medium mb-2">Analysis Failed</h4>
                      <div className="text-red-300/80 text-sm whitespace-pre-line leading-relaxed">
                        {error}
                      </div>
                      {error.includes("API 서버에 연결할 수 없습니다") && (
                        <div className="mt-4 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700/50">
                          <p className="text-xs text-zinc-400 mb-2">
                            <strong className="text-zinc-300">💡 빠른 해결:</strong>
                          </p>
                          <div className="space-y-1 text-xs text-zinc-400 font-mono">
                            <p className="text-zinc-300">터미널에서 실행:</p>
                            <p className="bg-zinc-900/50 px-2 py-1 rounded border border-zinc-700/50">
                              npm run dev:all
                            </p>
                            <p className="text-zinc-500 text-xs mt-2">
                              또는 API 서버만: <span className="font-mono">cd api && npm run dev</span>
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Analysis Result */}
              {result && !loading && (
                <>
                  {/* Analysis */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <h3 className="font-semibold text-lg">Analysis</h3>
                    </div>
                    <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700/30">
                      <p className="text-sm text-zinc-300 whitespace-pre-wrap">
                        {result.analysis}
                      </p>
                    </div>
                  </div>

                  <Separator className="bg-zinc-800" />

                  {/* Suggestions */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        Suggestions
                      </h3>
                      {detectMissingEnvironmentVariable(errorMessage) && owner && repo && (
                        <Button
                          onClick={() => setQuickFixOpen(true)}
                          size="sm"
                          className="bg-yellow-600 hover:bg-yellow-700 text-white gap-2"
                        >
                          <Zap className="w-4 h-4" />
                          Quick Fix
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {result.suggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg hover:bg-purple-500/20 transition-colors cursor-pointer group"
                          onClick={() => {
                            // 환경 변수 관련 제안인 경우 Quick Fix 열기
                            if (suggestion.toLowerCase().includes("environment variable") && owner && repo) {
                              setQuickFixOpen(true);
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <Badge
                              variant="outline"
                              className="shrink-0 mt-0.5 bg-purple-500/20 text-purple-300 border-purple-500/50"
                            >
                              {index + 1}
                            </Badge>
                            <p className="text-sm text-zinc-300 flex-1">{suggestion}</p>
                            {suggestion.toLowerCase().includes("environment variable") && (
                              <Zap className="w-4 h-4 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-zinc-800" />

                  {/* Fix Steps */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-blue-500" />
                      Step-by-Step Fix
                    </h3>
                    <div className="space-y-2">
                      {result.fixSteps.map((step, index) => (
                        <div
                          key={index}
                          className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg"
                        >
                          <div className="flex items-start gap-3">
                            <div className="shrink-0 w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-xs font-medium text-blue-300 mt-0.5">
                              {index + 1}
                            </div>
                            <p className="text-sm text-zinc-300 flex-1">{step}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Original Error (Reference) */}
              {!loading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-zinc-400">Original Error</h3>
                    {detectMissingEnvironmentVariable(errorMessage) && owner && repo && (
                      <Button
                        onClick={() => setQuickFixOpen(true)}
                        size="sm"
                        variant="outline"
                        className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 gap-2"
                      >
                        <Zap className="w-3 h-3" />
                        Fix
                      </Button>
                    )}
                  </div>
                  <div
                    className={`p-3 bg-zinc-800/30 rounded-lg border border-zinc-700/30 ${
                      detectMissingEnvironmentVariable(errorMessage) && owner && repo
                        ? "hover:bg-zinc-800/50 cursor-pointer transition-colors group"
                        : ""
                    }`}
                    onClick={() => {
                      if (detectMissingEnvironmentVariable(errorMessage) && owner && repo) {
                        setQuickFixOpen(true);
                      }
                    }}
                  >
                    <p className="text-xs text-zinc-400 font-mono whitespace-pre-wrap break-words flex items-center gap-2">
                      {errorMessage}
                      {detectMissingEnvironmentVariable(errorMessage) && owner && repo && (
                        <Zap className="w-3 h-3 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 px-6 py-4 border-t border-zinc-800 shrink-0">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-zinc-700 hover:bg-zinc-800"
            >
              Close
            </Button>
            {result && (
              <Button
                onClick={handleAnalyze}
                className="bg-purple-600 hover:bg-purple-700"
                disabled={loading}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Re-analyze
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Quick Fix Dialog */}
      {owner && repo && (
        <QuickFixDialog
          open={quickFixOpen}
          onOpenChange={setQuickFixOpen}
          errorMessage={errorMessage}
          owner={owner}
          repo={repo}
          onFixComplete={() => {
            // Quick Fix 완료 후 재분석할 수 있도록
            setResult(null);
          }}
        />
      )}
    </>
  );
}

