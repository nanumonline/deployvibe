import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowRight, Github, CheckCircle2, AlertCircle, Loader2, HelpCircle, ExternalLink, Copy, Plus } from "lucide-react";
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
import { createProjectFromAnalysis } from "@/utils/github/project";
import { supabase } from "@/utils/supabase/client";
import { getIntegrationsByProvider, getIntegrations, getDecryptedToken, type Integration } from "@/utils/integrations";
import { DeployStrategyFactory } from "@/lib/deploy-strategy";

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

    // Integration에서 토큰 가져오기 또는 수동 입력 토큰 사용
    if (useManualToken) {
      if (!manualToken.trim()) {
        notify('error', 'Token Required', `Please enter your ${selectedProvider} Access Token`);
        return;
      }
      tokenToUse = manualToken.trim();
    } else {
      if (!selectedIntegrationId) {
        notify('error', 'Integration Required', 'Please select a deployment provider or enter a token manually');
        return;
      }

      // Integration에서 토큰 복호화
      const tokenResult = await getDecryptedToken(selectedIntegrationId);
      if (tokenResult.error || !tokenResult.token) {
        notify('error', 'Token Error', tokenResult.error || 'Failed to retrieve token from integration');
        return;
      }
      tokenToUse = tokenResult.token;
    }

    // Secret 매핑 가져오기 (provider에 따라 다른 secret 이름 사용)
    const secretMapping = strategy.getSecretMapping();
    const primarySecretName = Object.keys(secretMapping)[0]; // 첫 번째 secret 이름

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
      // Secret 이름은 provider에 따라 동적으로 설정
      const secrets: Record<string, string> = {};
      secrets[primarySecretName] = tokenToUse;
      
      const result = await createProjectFromAnalysis(
        repoUrl,
        analysisResult,
        secrets,
        selectedProvider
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

                  {/* Deployment Provider Selection */}
                  <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-zinc-300">
                          Deployment Provider
                        </label>
                        <HelpCircle className="w-4 h-4 text-zinc-500" />
                      </div>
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
                                      {integration.alias}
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
                          🔒 Token will be encrypted and stored ONLY in your GitHub Repository Secrets.
                        </p>
                        <p className="text-xs text-purple-400/80">
                          📍 This token will be automatically registered as{" "}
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
