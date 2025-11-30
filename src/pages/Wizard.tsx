import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight, Github, CheckCircle2, AlertCircle, Loader2, HelpCircle, ExternalLink, Copy, Plus, Eye } from "lucide-react";
import { useNotifications } from "@/contexts/NotificationContext";
import { RepoAnalyzer } from "@/components/RepoAnalyzer";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { supabase } from "@/utils/supabase/client";
import { getIntegrationsByProvider, getIntegrations, type Integration } from "@/utils/integrations";
import { DeployStrategyFactory } from "@/lib/deploy-strategy";
import { createProjectFromAnalysis } from "@/utils/github/project";

// API 서버 URL (환경 변수 또는 기본값)
// API 서버가 없으면 클라이언트 사이드 함수로 fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const USE_API_SERVER = import.meta.env.VITE_USE_API_SERVER !== "false"; // 기본값: true (환경 변수로 제어 가능)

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
  const [selectedProvider, setSelectedProvider] = useState<string>("vercel"); // 배포 프로바이더 선택
  const [manualToken, setManualToken] = useState(""); // Fallback for manual token input
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<string>("");
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loadingIntegrations, setLoadingIntegrations] = useState(false);
  const [useManualToken, setUseManualToken] = useState(false);
  const [enablePreview, setEnablePreview] = useState(true); // 기본값: 프리뷰 활성화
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
    // Integration 목록 로드
    loadIntegrations();
  };

  // 선택한 Provider의 integrations 로드
  const loadIntegrations = async (provider?: string) => {
    const targetProvider = provider || selectedProvider;
    setLoadingIntegrations(true);
    try {
      const result = await getIntegrationsByProvider(targetProvider as Integration["provider"]);
      if (result.error) {
        console.warn("Failed to load integrations:", result.error);
      } else {
        setIntegrations(result.integrations);
        // 기본적으로 첫 번째 integration 선택 (Integration 모드일 때만)
        if (result.integrations.length > 0 && !useManualToken) {
          setSelectedIntegrationId(result.integrations[0].id);
        } else {
          // Integration이 없으면 수동 토큰 모드로 전환
          setSelectedIntegrationId("");
        }
      }
    } catch (error: any) {
      console.error("Error loading integrations:", error);
    } finally {
      setLoadingIntegrations(false);
    }
  };

  // Provider 변경 핸들러
  const handleProviderChange = (newProvider: string) => {
    setSelectedProvider(newProvider);
    setSelectedIntegrationId(""); // Integration 선택 초기화
    setManualToken(""); // 수동 토큰 초기화
    // 새로운 Provider의 integrations 로드
    loadIntegrations(newProvider);
  };

  const handleDeploy = async () => {
    if (!analysisResult || !repoUrl) {
      return;
    }

    let tokenToUse = "";

    // DeployStrategy 가져오기
    const strategy = DeployStrategyFactory.getStrategy(selectedProvider);
    if (!strategy) {
      notify('error', 'Invalid Provider', `Unsupported provider: ${selectedProvider}`);
      return;
    }

    // Integration ID 또는 수동 토큰 확인
    let integrationIdToUse: string | undefined = undefined;
    let secrets: Record<string, string> | undefined = undefined;

    if (useManualToken) {
      if (!manualToken.trim()) {
        notify('error', 'Token Required', `Please enter your ${selectedProvider} Access Token`);
        return;
      }
      // 수동 토큰 입력 시 envs로 전달
      const secretMapping = strategy.getSecretMapping();
      const primarySecretName = Object.keys(secretMapping)[0]; // 첫 번째 secret 이름
      secrets = {};
      secrets[primarySecretName] = manualToken.trim();
    } else {
      if (!selectedIntegrationId) {
        notify('error', 'Integration Required', 'Please select a deployment provider or enter a token manually');
        return;
      }
      // Integration ID만 전달 (백엔드에서 복호화)
      integrationIdToUse = selectedIntegrationId;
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

      // API 서버 사용 여부 확인 및 fallback 로직
      let useApiServer = USE_API_SERVER;
      let result: any = null;

      // API 서버를 사용하려고 시도 (실패 시 클라이언트 사이드로 fallback)
      if (useApiServer) {
        try {
          const repoMatch = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?\/?$/);
          if (!repoMatch) {
            throw new Error('Invalid URL format');
          }

          const [, owner, name] = repoMatch;

          // API 호출 시도 (타임아웃: 5초)
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);

          const res = await fetch(`${API_BASE_URL}/project/create`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              repo: {
                owner,
                name,
                url: repoUrl,
                default_branch: analysisResult.repo.default_branch || "main",
              },
              framework: analysisResult.analysis.framework,
              integrationId: integrationIdToUse || undefined,
              deployTarget: selectedProvider,
              githubToken: session.provider_token,
              envs: secrets,
            }),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!res.ok) {
            // 404나 5xx 에러는 API 서버가 없거나 문제가 있는 경우
            if (res.status === 404 || res.status >= 500) {
              throw new Error(`API server unavailable: ${res.status}`);
            }
            // 4xx 에러 (404 제외)는 다른 문제이므로 그대로 던짐
            throw new Error(`API request failed: ${res.status}`);
          }

          result = await res.json();
        } catch (apiError: any) {
          // API 서버 연결 실패 시 클라이언트 사이드로 fallback
          const errorMessage = String(apiError.message || '');
          const errorName = String(apiError.name || '');
          const errorString = String(apiError);
          
          // 404나 연결 에러는 fallback
          const isConnectionError = 
            errorName === 'AbortError' ||
            errorName === 'TimeoutError' ||
            errorName === 'TypeError' ||
            errorMessage.includes('Failed to fetch') ||
            errorMessage.includes('ERR_CONNECTION_REFUSED') ||
            errorMessage.includes('NetworkError') ||
            errorMessage.includes('network') ||
            errorMessage.includes('Connection refused') ||
            errorMessage.includes('fetch failed') ||
            errorMessage.includes('TypeError') ||
            errorMessage.includes('API server unavailable') ||
            errorMessage.includes('404') ||
            errorString.includes('ERR_CONNECTION_REFUSED') ||
            errorString.includes('Failed to fetch');

          if (isConnectionError) {
            console.warn("API server unavailable, falling back to client-side:", apiError);
            notify(
              'info',
              'Using Client-Side Mode',
              'API server is not available. Using client-side deployment instead.'
            );
            useApiServer = false;
          } else {
            // 다른 에러는 재발생
            throw apiError;
          }
        }
      }

      // 클라이언트 사이드 함수 사용 (API 서버 실패 시 또는 기본값)
      if (!useApiServer || !result) {
        // 통합 프로젝트 생성 (Secret 설정 + 워크플로우 생성 + DB 저장)
        result = await createProjectFromAnalysis(
          repoUrl,
          analysisResult,
          secrets, // 수동 토큰 입력 시에만 사용
          selectedProvider,
          integrationIdToUse // Integration 선택 시 사용
        );
      }

      if (result.success) {
        // 프리뷰 옵션이 활성화된 경우 프리뷰 배포 생성
        if (enablePreview && result.projectId && analysisResult?.repo?.name) {
          try {
            const { triggerPreviewDeployment } = await import("@/utils/github/preview-deploy");
            const previewResult = await triggerPreviewDeployment(result.projectId);
            
            if (previewResult.success) {
              notify(
                'success',
                'Preview Created',
                `Preview deployment is being created. Check the Preview tab in project details.`
              );
            } else {
              console.warn("Preview deployment trigger failed:", previewResult.error);
              notify(
                'warning',
                'Preview Partially Created',
                'Preview record created but deployment trigger failed. You can create preview from the Preview tab.'
              );
            }
          } catch (previewError) {
            console.warn("Preview creation failed (non-critical):", previewError);
            // 프리뷰 생성 실패는 치명적이지 않으므로 계속 진행
          }
        }

        notify(
          'success',
          enablePreview ? 'Project & Preview Created' : 'Project Created Successfully',
          enablePreview
            ? `Your project has been set up with CI/CD pipeline and preview deployment!`
            : `Your project has been set up with CI/CD pipeline! Project ID: ${result.projectId}`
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

                  {/* Deployment Provider Selection */}
                  <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-zinc-300">
                          Deployment Provider
                        </label>
                        <HelpCircle className="w-4 h-4 text-zinc-500" />
                      </div>
                      <Link
                        to="/dashboard/settings"
                        className="text-xs text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1"
                      >
                        Manage Keys
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Provider 선택 */}
                    <div className="mb-4">
                      <Label className="text-xs text-zinc-400 mb-2 block">
                        Select Provider
                      </Label>
                      <Select
                        value={selectedProvider}
                        onValueChange={handleProviderChange}
                        disabled={isDeploying}
                      >
                        <SelectTrigger className="bg-black border-zinc-800 text-foreground">
                          <SelectValue placeholder="Select deployment provider" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800">
                          <SelectItem value="vercel" className="text-white">
                            <span className="flex items-center gap-2">
                              <span className="text-xl">▲</span>
                              <span>Vercel</span>
                            </span>
                          </SelectItem>
                          <SelectItem value="netlify" className="text-white">
                            <span className="flex items-center gap-2">
                              <span className="text-[#00C7B7] font-bold">N</span>
                              <span>Netlify</span>
                            </span>
                          </SelectItem>
                          <SelectItem value="cloudflare" className="text-white">
                            <span className="flex items-center gap-2">
                              <span className="text-orange-500">☁</span>
                              <span>Cloudflare Pages</span>
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Integration 선택 또는 수동 토큰 입력 선택 */}
                    <div className="space-y-4">
                      {!useManualToken && (
                        <div>
                          <Label className="text-xs text-zinc-400 mb-2 block">
                            Select {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)} Integration
                          </Label>
                          {loadingIntegrations ? (
                            <div className="flex items-center gap-2 text-zinc-500 text-sm py-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading integrations...
                            </div>
                          ) : integrations.length > 0 ? (
                            <Select
                              value={selectedIntegrationId}
                              onValueChange={setSelectedIntegrationId}
                              disabled={isDeploying}
                            >
                              <SelectTrigger className="bg-black border-zinc-800 text-foreground">
                                <SelectValue placeholder={`Select a ${selectedProvider} integration`} />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                <SelectGroup>
                                  <SelectLabel className="capitalize">{selectedProvider}</SelectLabel>
                                  {integrations.map((integration) => (
                                    <SelectItem
                                      key={integration.id}
                                      value={integration.id}
                                      className="text-white"
                                    >
                                      <span className="flex items-center gap-2">
                                        <span className="capitalize font-bold text-purple-400">
                                          [{integration.provider}]
                                        </span>
                                        <span>{integration.alias}</span>
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded text-sm text-yellow-400">
                              No {selectedProvider} integrations found.{" "}
                              <Link
                                to="/dashboard/settings"
                                className="underline hover:text-yellow-300"
                              >
                                Add one in Settings
                              </Link>{" "}
                              or use manual token input below.
                            </div>
                          )}
                        </div>
                      )}

                      {/* 수동 토큰 입력 옵션 */}
                      {useManualToken && (
                        <div>
                          <Label className="text-xs text-zinc-400 mb-2 block">
                            {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)} Access Token
                          </Label>
                          <Input
                            type="password"
                            placeholder={
                              selectedProvider === "vercel"
                                ? "vercel_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                                : selectedProvider === "netlify"
                                ? "netlify_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                                : "Your access token"
                            }
                            value={manualToken}
                            onChange={(e) => {
                              setManualToken(e.target.value);
                              setError("");
                            }}
                            disabled={isDeploying}
                            className="bg-black border-zinc-800 text-foreground focus-visible:ring-purple-500/50 font-mono text-sm"
                          />
                          {manualToken && manualToken.length < 20 && (
                            <p className="text-xs text-yellow-500/80 mt-1">
                              ⚠️ Token seems too short. Please check if you copied the complete token.
                            </p>
                          )}
                        </div>
                      )}

                      {/* 토글 버튼 */}
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newMode = !useManualToken;
                            setUseManualToken(newMode);
                            if (newMode) {
                              // 수동 토큰 모드로 전환: Integration 선택 해제
                              setSelectedIntegrationId("");
                            } else {
                              // Integration 모드로 전환: 토큰 입력 초기화
                              setManualToken("");
                              // 첫 번째 Integration 자동 선택
                              if (integrations.length > 0) {
                                setSelectedIntegrationId(integrations[0].id);
                              }
                            }
                          }}
                          className="text-xs border-zinc-700"
                        >
                          {useManualToken ? (
                            <>
                              <Plus className="w-3 h-3 mr-1" />
                              Use Integration Instead
                            </>
                          ) : (
                            <>
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Enter Token Manually
                            </>
                          )}
                        </Button>
                        {!useManualToken && integrations.length === 0 && (
                          <Link to="/dashboard/settings">
                            <Button
                              type="button"
                              size="sm"
                              className="text-xs bg-purple-600 hover:bg-purple-700"
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              Add Integration
                            </Button>
                          </Link>
                        )}
                      </div>

                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-zinc-500">
                          🔒 We will use the secure token stored in your account to configure CI/CD.
                        </p>
                        <p className="text-xs text-purple-400/80">
                          📍 The token will be automatically registered as{" "}
                          <code className="bg-zinc-900 px-1 rounded">
                            {(() => {
                              const strategy = DeployStrategyFactory.getStrategy(selectedProvider);
                              const secretMapping = strategy.getSecretMapping();
                              return Object.keys(secretMapping)[0] || "TOKEN";
                            })()}
                          </code> in your
                          GitHub Repository Secrets when you click "Confirm & Deploy".
                        </p>
                      </div>
                    </div>

                    {/* 가이드 Accordion */}
                    <Accordion type="single" collapsible className="mt-4">
                      <AccordionItem value="guide" className="border-zinc-800">
                        <AccordionTrigger className="text-xs text-zinc-400 hover:text-zinc-300 py-2">
                          <span className="flex items-center gap-2">
                            <HelpCircle className="w-3 h-3" />
                            How to get your {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)} Access Token?
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-zinc-400 space-y-3 pt-2">
                          {selectedProvider === "vercel" && (
                            <>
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
                              </div>
                            </>
                          )}
                          {selectedProvider === "netlify" && (
                            <>
                              <div className="space-y-2">
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">1.</span>
                                  <div>
                                    <p>Visit the Netlify User Settings:</p>
                                    <a
                                      href="https://app.netlify.com/user/applications#personal-access-tokens"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1 mt-1"
                                    >
                                      https://app.netlify.com/user/applications
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </div>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">2.</span>
                                  <p>Click <strong className="text-zinc-300">"New access token"</strong> button</p>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">3.</span>
                                  <p>Give it a description and click <strong className="text-zinc-300">"Generate token"</strong></p>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">4.</span>
                                  <div>
                                    <p>Copy the token immediately</p>
                                    <p className="text-zinc-500 mt-1 italic">
                                      ⚠️ Important: Copy it now! You won't be able to see it again.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                          {selectedProvider === "cloudflare" && (
                            <>
                              <div className="space-y-2">
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">1.</span>
                                  <div>
                                    <p>Visit Cloudflare API Tokens page:</p>
                                    <a
                                      href="https://dash.cloudflare.com/profile/api-tokens"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1 mt-1"
                                    >
                                      https://dash.cloudflare.com/profile/api-tokens
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </div>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">2.</span>
                                  <p>Click <strong className="text-zinc-300">"Create Token"</strong></p>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">3.</span>
                                  <p>Select <strong className="text-zinc-300">"Edit Cloudflare Workers"</strong> template or create custom token with Pages permissions</p>
                                </div>
                                <div className="flex items-start gap-2">
                                  <span className="text-purple-400 font-semibold min-w-[20px]">4.</span>
                                  <p>Copy the token and your Account ID</p>
                                </div>
                              </div>
                            </>
                          )}
                          <p className="text-zinc-500 text-xs mt-3">
                            ✅ <strong>전체 토큰을 입력하세요</strong>
                          </p>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>

                  {/* Preview Option */}
                  <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 mb-6">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="enable-preview"
                        checked={enablePreview}
                        onCheckedChange={(checked) => setEnablePreview(checked === true)}
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <label
                          htmlFor="enable-preview"
                          className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4 text-purple-400" />
                          배포 전 프리뷰 (Preview before deployment)
                        </label>
                        <p className="text-xs text-zinc-400 mt-1">
                          배포 전에 사이트를 미리 확인할 수 있습니다. 프리뷰 URL에서 확인 후 실제 배포로 진행하세요.
                        </p>
                      </div>
                    </div>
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
                      disabled={
                        isDeploying || 
                        (useManualToken 
                          ? !manualToken.trim() 
                          : (integrations.length > 0 && !selectedIntegrationId))
                      }
                      className="bg-purple-600 hover:bg-purple-700 text-white px-8 relative overflow-hidden min-w-[180px] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeploying ? (
                        <>
                          <span className="absolute inset-0 bg-white/20 animate-pulse" />
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          {enablePreview ? "Creating Preview..." : "Provisioning CI/CD..."}
                        </>
                      ) : (
                        <>
                          {enablePreview ? (
                            <>
                              <Eye className="mr-2 h-4 w-4 inline" />
                              Preview & Deploy 🚀
                            </>
                          ) : (
                            <>
                              Confirm & Deploy 🚀
                            </>
                          )}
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
