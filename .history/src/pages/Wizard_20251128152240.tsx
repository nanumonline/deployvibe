import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Github, CheckCircle2, AlertCircle, Loader2, HelpCircle, ExternalLink, Copy } from "lucide-react";
import { useNotifications } from "@/contexts/NotificationContext";
import { RepoAnalyzer } from "@/components/RepoAnalyzer";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { createProjectFromAnalysis } from "@/utils/github/project";
import { supabase } from "@/utils/supabase/client";

type WizardStep = "input" | "analyzing" | "config";

const Wizard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // URL에서 repo 파라미터 가져오기
  const initialRepo = searchParams.get("repo") ? decodeURIComponent(searchParams.get("repo")!) : "";
  
  const [repoUrl, setRepoUrl] = useState(initialRepo);
  const [step, setStep] = useState<WizardStep>(initialRepo ? "analyzing" : "input");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const [isDeploying, setIsDeploying] = useState(false);
  const [vercelToken, setVercelToken] = useState("");
  const { notify } = useNotifications();

  // 초기 Repo URL이 있으면 바로 분석 시작
  useEffect(() => {
    if (initialRepo) {
      const repoInfo = parseGitHubUrl(initialRepo);
      if (repoInfo) {
        notify('info', 'Analysis Started', `Analyzing ${repoInfo.owner}/${repoInfo.repo}...`);
      }
    }
  }, [initialRepo, notify]);

  const parseGitHubUrl = (url: string): { owner: string; repo: string } | null => {
    try {
      const patterns = [
        /github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?$/,
        /github\.com\/([^\/]+)\/([^\/]+)/,
      ];

      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          return { owner: match[1], repo: match[2] };
        }
      }
      return null;
    } catch {
      return null;
    }
  };

  const startAnalysis = () => {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    const repoInfo = parseGitHubUrl(repoUrl);
    if (!repoInfo) {
      setError("Invalid GitHub URL. Please use format: https://github.com/username/repository");
      notify('error', 'Invalid URL', 'Please enter a valid GitHub repository URL');
      return;
    }

    setError("");
    notify('info', 'Analysis Started', `Analyzing ${repoInfo.owner}/${repoInfo.repo}...`);
    setStep("analyzing");
  };

  const handleAnalysisComplete = (data: { repo: any; analysis: any }) => {
    setAnalysisResult(data);
    setStep("config"); // 분석 완료 시 설정 화면으로 이동
    notify('success', 'Analysis Complete', `${data.repo.name} is ready for deployment`);
  };

  const handleDeploy = async () => {
    if (!analysisResult || !repoUrl || !vercelToken.trim()) {
      if (!vercelToken.trim()) {
        notify('error', 'Token Required', 'Please enter your Vercel Access Token');
      }
      return;
    }

    setIsDeploying(true);

    try {
      // GitHub 로그인 상태 사전 확인
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.provider_token) {
        const provider = session?.user?.app_metadata?.provider;
        if (provider === "email") {
          notify(
            'error',
            'GitHub Login Required',
            'Please log out and sign in with GitHub (not email) to deploy repositories. Email login does not provide GitHub repository access.'
          );
          // 자동으로 로그아웃하고 로그인 페이지로 이동
          setTimeout(() => {
            supabase.auth.signOut().then(() => {
              navigate("/login?next=/dashboard/new&repo=" + encodeURIComponent(repoUrl));
            });
          }, 2000);
        } else {
          notify(
            'error',
            'GitHub Token Missing',
            'GitHub authentication token not found. Please log out and sign in again with GitHub.'
          );
          // 자동으로 로그아웃하고 로그인 페이지로 이동
          setTimeout(() => {
            supabase.auth.signOut().then(() => {
              navigate("/login?next=/dashboard/new&repo=" + encodeURIComponent(repoUrl));
            });
          }, 2000);
        }
        setIsDeploying(false);
        return;
      }

      // 통합 프로젝트 생성 (Secret 설정 + 워크플로우 생성 + DB 저장)
      const result = await createProjectFromAnalysis(
        repoUrl,
        analysisResult,
        {
          VERCEL_TOKEN: vercelToken,
        },
        "vercel"
      );

      if (result.success) {
        notify(
          'success',
          'Project Created Successfully',
          `Your project has been set up with CI/CD pipeline! Project ID: ${result.projectId}`
        );

        // 성공 시 방금 만든 프로젝트의 상세 페이지로 직행 🚀
        setTimeout(() => {
          navigate(`/dashboard/project/${result.projectId}`);
        }, 1500);
      } else {
        // 에러 메시지에 따라 다른 안내
        if (result.error?.includes("GitHub login required") || result.error?.includes("GitHub token not found")) {
          notify(
            'error',
            'GitHub Login Required',
            'Please log out and sign in with GitHub to continue. Email login does not provide GitHub repository access.'
          );
          // 자동으로 로그아웃하고 로그인 페이지로 이동
          setTimeout(() => {
            supabase.auth.signOut().then(() => {
              navigate("/login?next=/dashboard/new&repo=" + encodeURIComponent(repoUrl));
            });
          }, 2000);
        } else if (result.error?.includes("write access") || result.error?.includes("access denied") || result.error?.includes("not found")) {
          // 권한 문제인 경우 상세 안내
          const repoMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
          const owner = repoMatch ? repoMatch[1] : "owner";
          const repo = repoMatch ? repoMatch[2] : "repo";
          
          // 리포지토리가 비어있는지 확인
          if (result.error?.includes("empty") || result.error?.includes("no commits")) {
            notify(
              'error',
              'Empty Repository',
              'This repository is empty. Please create an initial commit first, then try again.'
            );
            
            setTimeout(() => {
              if (confirm(
                `This repository appears to be empty (no commits yet).\n\n` +
                `You need to create an initial commit before deploying:\n\n` +
                `1. Go to the repository and create a README.md file\n` +
                `2. Or use Git commands to make your first commit\n` +
                `3. Then try deploying again\n\n` +
                `Would you like to open the repository page?`
              )) {
                window.open(`https://github.com/${owner}/${repo}`, '_blank');
              }
            }, 2000);
          } else {
            notify(
              'error',
              'Repository Access Issue',
              `Cannot deploy ${owner}/${repo}. This might be due to repository permissions or an empty repository.`
            );
            
            // 권한 가이드 링크 제공 (선택사항)
            setTimeout(() => {
              if (confirm(
                `Cannot deploy this repository. Possible reasons:\n\n` +
                `1. Repository is empty (no commits yet)\n` +
                `2. Write permissions issue\n` +
                `3. GitHub OAuth app permissions\n\n` +
                `Would you like to:\n` +
                `- Open repository page (to check if it's empty)?\n` +
                `- Open GitHub OAuth settings?`
              )) {
                const choice = confirm("Click OK for repository page, Cancel for OAuth settings");
                if (choice) {
                  window.open(`https://github.com/${owner}/${repo}`, '_blank');
                } else {
                  window.open('https://github.com/settings/applications', '_blank');
                }
              }
            }, 2000);
          }
        } else {
          throw new Error(result.error || "Failed to create project");
        }
      }
    } catch (error: any) {
      console.error("Project creation error:", error);
      
      // 더 구체적인 에러 메시지
      let errorMessage = error.message || "Failed to set up project. Please try again.";
      
      if (error.message?.includes("encrypt")) {
        errorMessage = "Failed to encrypt Vercel token. Please check if the token is valid and try again.";
      } else if (error.message?.includes("403") || error.message?.includes("Access denied")) {
        errorMessage = "Access denied to repository. Please ensure you have write access to the repository.";
      } else if (error.message?.includes("404")) {
        errorMessage = "Repository not found. Please check the repository URL and your access permissions.";
      } else if (error.message?.includes("422")) {
        errorMessage = "Invalid repository or branch name. Please check your repository settings.";
      }
      
      notify(
        'error',
        'Deployment Failed',
        errorMessage
      );
    } finally {
      setIsDeploying(false);
    }
  };




  return (
    <div className="flex-1 overflow-auto p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Create New Project</h1>
          <p className="text-muted-foreground">Deploy your GitHub repository in seconds.</p>
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: Repo Input */}
          {step === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card className="bg-zinc-900/50 border-zinc-800 p-6">
                <label className="text-sm font-medium mb-2 block text-foreground">
                  GitHub Repository URL
                </label>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Github className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                    <Input
                      value={repoUrl}
                      onChange={(e) => {
                        setRepoUrl(e.target.value);
                        setError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          startAnalysis();
                        }
                      }}
                      placeholder="https://github.com/username/repo"
                      className="pl-10 h-11 bg-zinc-950 border-zinc-800 text-foreground"
                    />
                  </div>
                  <Button size="lg" onClick={startAnalysis} disabled={!repoUrl.trim()}>
                    Analyze <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
                {error && (
                  <div className="flex items-center gap-2 text-destructive text-sm mt-3">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* STEP 2: Analyzing (Terminal UI) */}
          {step === "analyzing" && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex justify-center"
            >
              {repoUrl && (
                <RepoAnalyzer repoUrl={repoUrl} onComplete={handleAnalysisComplete} />
              )}
            </motion.div>
          )}

          {/* STEP 3: Configuration (Preview) */}
          {step === "config" && analysisResult && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-green-500/20 text-green-500 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-foreground">Analysis Complete!</h2>
                      <p className="text-muted-foreground text-sm">
                        We detected the following configuration:
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                      <span className="text-xs text-zinc-500 uppercase">Framework</span>
                      <div className="text-lg font-medium text-foreground mt-1">
                        {analysisResult.analysis.framework}
                      </div>
                    </div>
                    <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                      <span className="text-xs text-zinc-500 uppercase">Build Command</span>
                      <div className="text-lg font-medium text-foreground mt-1 font-mono">
                        {analysisResult.analysis.buildCommand || "N/A"}
                      </div>
                    </div>
                    {analysisResult.analysis.outputDir && (
                      <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                        <span className="text-xs text-zinc-500 uppercase">Output Directory</span>
                        <div className="text-lg font-medium text-foreground mt-1 font-mono">
                          {analysisResult.analysis.outputDir}
                        </div>
                      </div>
                    )}
                    {analysisResult.repo && (
                      <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                        <span className="text-xs text-zinc-500 uppercase">Repository</span>
                        <div className="text-lg font-medium text-foreground mt-1">
                          {analysisResult.repo.full_name}
                        </div>
                        {analysisResult.repo.is_private && (
                          <span className="text-xs text-yellow-400 mt-1 block">Private</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Vercel Token Input */}
                  <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-zinc-300">
                          Vercel Access Token
                        </label>
                        <HelpCircle className="w-4 h-4 text-zinc-500" />
                      </div>
                      <a
                        href="https://vercel.com/account/tokens"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-purple-400 hover:text-purple-300 hover:underline transition-colors flex items-center gap-1"
                      >
                        Get Token <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <Input
                      type="password"
                      placeholder="vercel_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx 또는 xxxxxxxxxxxxxx"
                      value={vercelToken}
                      onChange={(e) => {
                        setVercelToken(e.target.value);
                        setError(""); // 입력 시 에러 초기화
                      }}
                      disabled={isDeploying}
                      className="bg-black border-zinc-800 text-foreground focus-visible:ring-purple-500/50 font-mono text-sm"
                    />
                    {vercelToken && vercelToken.length < 20 && (
                      <p className="text-xs text-yellow-500/80 mt-1">
                        ⚠️ Token seems too short. Please check if you copied the complete token.
                      </p>
                    )}
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-zinc-500">
                        🔒 We encrypt this token and store it ONLY in your GitHub Repository Secrets.
                      </p>
                      <p className="text-xs text-purple-400/80">
                        📍 This token will be automatically registered as <code className="bg-zinc-900 px-1 rounded">VERCEL_TOKEN</code> in your GitHub Repository Secrets when you click "Confirm & Deploy".
                      </p>
                      <p className="text-xs text-yellow-500/80">
                        ⚠️ Never share your token publicly. If exposed, revoke it immediately.
                      </p>
                    </div>

                    {/* 가이드 Accordion */}
                    <Accordion type="single" collapsible className="mt-4">
                      <AccordionItem value="guide" className="border-zinc-800">
                        <AccordionTrigger className="text-xs text-zinc-400 hover:text-zinc-300 py-2">
                          <span className="flex items-center gap-2">
                            <HelpCircle className="w-3 h-3" />
                            How to get your Vercel Access Token?
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-zinc-400 space-y-3 pt-2">
                          <div className="space-y-2">
                            <div className="flex items-start gap-2">
                              <span className="text-purple-400 font-semibold min-w-[20px]">1.</span>
                              <div>
                                <p>Visit the Vercel Tokens page:</p>
                                <a
                                  href="https://vercel.com/account/tokens"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1 mt-1"
                                >
                                  https://vercel.com/account/tokens
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-purple-400 font-semibold min-w-[20px]">2.</span>
                              <p>Click <strong className="text-zinc-300">"Create Token"</strong> button</p>
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-purple-400 font-semibold min-w-[20px]">3.</span>
                              <div>
                                <p>Give it a name (e.g., "DeployVibe") and set expiration:</p>
                                <p className="text-zinc-500 mt-1">• No expiration (recommended for CI/CD)</p>
                                <p className="text-zinc-500">• Or set a custom expiration date</p>
                                <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800 mt-2">
                                  <p className="text-zinc-300 text-xs font-semibold mb-1">🔑 Scope 설정:</p>
                                  <p className="text-zinc-400 text-xs">• <strong>Full Account Access</strong> (권장) - 모든 프로젝트 배포 가능</p>
                                  <p className="text-zinc-400 text-xs mt-1">• 또는 특정 프로젝트/팀 선택 - 제한된 권한</p>
                                  <p className="text-zinc-500 text-xs mt-2 italic">
                                    💡 GitHub Actions에서 배포하려면 프로젝트 읽기/쓰기 권한이 필요합니다.
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-purple-400 font-semibold min-w-[20px]">4.</span>
                              <div>
                                <p>Click <strong className="text-zinc-300">"Create"</strong> and copy the token</p>
                                <p className="text-zinc-500 mt-1 italic">
                                  ⚠️ Important: Copy it now! You won't be able to see it again.
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-purple-400 font-semibold min-w-[20px]">5.</span>
                              <p>Paste the token in the field above</p>
                            </div>
                          </div>
                          <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800 mt-3">
                            <p className="text-zinc-300 font-semibold mb-1">💡 Token Format:</p>
                            <p className="text-zinc-400 font-mono text-xs break-all">
                              vercel_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
                            </p>
                            <p className="text-zinc-500 text-xs mt-2">
                              ✅ <strong>전체 토큰을 입력하세요</strong>
                            </p>
                            <p className="text-zinc-500 text-xs mt-1">
                              • 대부분의 토큰은 <code className="bg-zinc-950 px-1 rounded">vercel_</code>로 시작합니다
                            </p>
                            <p className="text-zinc-500 text-xs mt-1">
                              • 일부 토큰은 접두사 없이 시작할 수 있습니다
                            </p>
                            <p className="text-zinc-500 text-xs mt-1">
                              • Vercel에서 복사한 전체 토큰을 그대로 붙여넣으세요
                            </p>
                          </div>
                          <div className="bg-blue-900/20 p-3 rounded border border-blue-800/30 mt-3">
                            <p className="text-blue-300 font-semibold mb-2 text-xs">🔑 Scope 설정 가이드:</p>
                            <div className="space-y-2 text-xs">
                              <div>
                                <p className="text-blue-200 font-medium">✅ 권장: Full Account Access</p>
                                <p className="text-blue-400/80 mt-1">
                                  • 모든 프로젝트에 배포 가능
                                </p>
                                <p className="text-blue-400/80">
                                  • 새로운 프로젝트도 자동으로 배포 가능
                                </p>
                                <p className="text-blue-400/80">
                                  • GitHub Actions에서 가장 유연하게 사용 가능
                                </p>
                              </div>
                              <div className="border-t border-blue-800/30 pt-2 mt-2">
                                <p className="text-blue-200 font-medium">⚠️ 제한된 권한 (선택사항):</p>
                                <p className="text-blue-400/80 mt-1">
                                  • 특정 프로젝트/팀만 선택 가능
                                </p>
                                <p className="text-blue-400/80">
                                  • 선택한 프로젝트에만 배포 가능
                                </p>
                                <p className="text-blue-400/80">
                                  • 보안이 중요한 경우 사용
                                </p>
                              </div>
                              <div className="border-t border-blue-800/30 pt-2 mt-2">
                                <p className="text-blue-200 font-medium">📋 필요한 권한:</p>
                                <p className="text-blue-400/80 mt-1">
                                  • 프로젝트 읽기 (Read)
                                </p>
                                <p className="text-blue-400/80">
                                  • 프로젝트 쓰기/배포 (Write/Deploy)
                                </p>
                                <p className="text-blue-400/80">
                                  • 환경 변수 읽기 (Environment Variables)
                                </p>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setStep("input")}
                      disabled={isDeploying}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleDeploy}
                      disabled={isDeploying || !vercelToken.trim()}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-8 relative overflow-hidden min-w-[180px] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeploying ? (
                        <>
                          <span className="absolute inset-0 bg-white/20 animate-pulse" />
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Provisioning CI/CD...
                        </>
                      ) : (
                        <>
                          Confirm & Deploy 🚀
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Wizard;
