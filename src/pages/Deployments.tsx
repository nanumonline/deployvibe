import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, CheckCircle2, XCircle, Clock, ArrowLeft, ExternalLink, Lightbulb, Search, Filter, Loader2, X, EyeOff, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useNotifications } from "@/contexts/NotificationContext";
import { getAllDeployments, type Deployment } from "@/utils/github/deployments";
import { supabase } from "@/utils/supabase/client";

type LogLevel = "info" | "success" | "error" | "warning";

interface LogEntry {
  id: number;
  timestamp: string;
  level: LogLevel;
  message: string;
  aiSuggestion?: string;
}

// Deployment 인터페이스는 utils/github/deployments.ts에서 import

const mockLogsSuccess: Omit<LogEntry, "id" | "timestamp">[] = [
  { level: "info", message: "🚀 Starting deployment..." },
  { level: "info", message: "📦 Cloning repository..." },
  { level: "success", message: "✓ Repository cloned successfully" },
  { level: "info", message: "🔍 Detecting framework..." },
  { level: "success", message: "✓ Detected: Next.js 14 (App Router)" },
  { level: "info", message: "📋 Installing dependencies..." },
  { level: "info", message: "npm install --production" },
  { level: "success", message: "✓ Dependencies installed (234 packages)" },
  { level: "info", message: "🏗️  Building application..." },
  { level: "info", message: "Route (app) compiling..." },
  { level: "success", message: "✓ Compiled successfully" },
  { level: "info", message: "🧪 Running tests..." },
  { level: "success", message: "✓ All tests passed (12/12)" },
  { level: "info", message: "🚢 Deploying to production..." },
  { level: "success", message: "✓ Deployment successful!" },
  { level: "success", message: "🌍 Live at: https://my-saas-app.vercel.app" },
];

const mockLogsFailed: Omit<LogEntry, "id" | "timestamp">[] = [
  { level: "info", message: "🚀 Starting deployment..." },
  { level: "info", message: "📦 Cloning repository..." },
  { level: "success", message: "✓ Repository cloned successfully" },
  { level: "info", message: "🔍 Detecting framework..." },
  { level: "success", message: "✓ Detected: Next.js 14 (App Router)" },
  { level: "info", message: "📋 Installing dependencies..." },
  { level: "info", message: "npm install --production" },
  { level: "success", message: "✓ Dependencies installed (234 packages)" },
  { level: "info", message: "🏗️  Building application..." },
  { level: "info", message: "Route (app) compiling..." },
  { 
    level: "error", 
    message: "✗ Error: Missing environment variable NEXT_PUBLIC_SUPABASE_URL",
    aiSuggestion: "환경 변수가 설정되지 않았습니다. Settings 탭에서 NEXT_PUBLIC_SUPABASE_URL을 추가하거나, .env.local 파일을 확인해주세요. Supabase 프로젝트 설정에서 API URL을 찾을 수 있습니다."
  },
  { 
    level: "error", 
    message: "✗ Build failed with exit code 1",
    aiSuggestion: "빌드가 실패했습니다. 환경 변수를 설정한 후 다시 배포를 시도해보세요."
  },
];

const Deployments = () => {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "success" | "building" | "failed" | "pending">("all");
  const [hasShownConfetti, setHasShownConfetti] = useState(false);
  const [hiddenDeployments, setHiddenDeployments] = useState<Set<string>>(new Set());
  const [deletedDeployments, setDeletedDeployments] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasTokenErrorRef = useRef<boolean>(false); // GitHub 토큰 에러 추적 (무한 루프 방지)
  const { notifyDeploymentStarted, notifyDeploymentSuccess, notifyDeploymentError, notify } = useNotifications();

  const [error, setError] = useState<string | null>(null);

  // 로컬 스토리지에서 숨김/삭제 목록 불러오기
  useEffect(() => {
    const storedHidden = localStorage.getItem("hiddenDeployments");
    if (storedHidden) {
      try {
        const hiddenIds = JSON.parse(storedHidden) as string[];
        setHiddenDeployments(new Set(hiddenIds));
      } catch (e) {
        console.error("Failed to parse hidden deployments:", e);
      }
    }

    const storedDeleted = localStorage.getItem("deletedDeployments");
    if (storedDeleted) {
      try {
        const deletedIds = JSON.parse(storedDeleted) as string[];
        setDeletedDeployments(new Set(deletedIds));
      } catch (e) {
        console.error("Failed to parse deleted deployments:", e);
      }
    }
  }, []);

  // 숨김 목록 저장
  const saveHiddenDeployments = (hidden: Set<string>) => {
    localStorage.setItem("hiddenDeployments", JSON.stringify(Array.from(hidden)));
    setHiddenDeployments(hidden);
  };

  // 삭제 목록 저장
  const saveDeletedDeployments = (deleted: Set<string>) => {
    localStorage.setItem("deletedDeployments", JSON.stringify(Array.from(deleted)));
    setDeletedDeployments(deleted);
  };

  // 배포 내역 숨기기
  const handleHideDeployment = (deploymentId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    const newHidden = new Set(hiddenDeployments);
    newHidden.add(deploymentId);
    saveHiddenDeployments(newHidden);
    notify('success', 'Hidden', 'Deployment hidden from list');
  };

  // 배포 내역 삭제 (개별 배포 내역만 로컬에서 숨김)
  const handleDeleteDeployment = (deployment: Deployment, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    
    // 확인 다이얼로그
    const confirmed = window.confirm(
      `Are you sure you want to remove this deployment from the list?\n\n` +
      `Deployment: ${deployment.commit}\n` +
      `Project: ${deployment.project}\n\n` +
      `This will only hide this specific deployment from your list.\n` +
      `The project and other deployments will remain visible.\n\n` +
      `This action can be undone by clicking "Restore All" above.`
    );

    if (!confirmed) return;

    // 로컬 스토리지에만 저장 (개별 배포 내역 ID로 삭제)
    const newDeleted = new Set(deletedDeployments);
    newDeleted.add(deployment.id); // deployment.id는 workflow run ID (고유함)
    // 숨김 목록에서도 제거 (삭제가 우선)
    const newHidden = new Set(hiddenDeployments);
    newHidden.delete(deployment.id);
    saveHiddenDeployments(newHidden);
    saveDeletedDeployments(newDeleted);
    
    notify('success', 'Removed', 'Deployment removed from list');
  };

  // 모든 숨김 해제
  const handleClearHidden = () => {
    saveHiddenDeployments(new Set());
    notify('success', 'Cleared', 'All hidden deployments are now visible');
  };

  // 모든 삭제 해제
  const handleClearDeleted = () => {
    saveDeletedDeployments(new Set());
    notify('success', 'Restored', 'All deleted deployments are now visible');
  };

  // 초기 세션 확인 및 토큰 갱신
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        const provider = session.user?.app_metadata?.provider;
        const hasProviderToken = !!session.provider_token;
        
        // GitHub로 로그인했지만 토큰이 없는 경우 세션 갱신 시도
        if (provider === "github" && !hasProviderToken) {
          console.log("GitHub session detected but token missing. Attempting to refresh session...");
          try {
            const { data: { session: refreshedSession }, error: refreshError } = await supabase.auth.refreshSession();
            
            if (refreshedSession?.provider_token) {
              console.log("✅ Session refreshed successfully. Token is now available.");
              // 에러 플래그 리셋하여 다음 fetchDeployments 호출 허용
              hasTokenErrorRef.current = false;
            } else {
              console.warn("⚠️ Session refresh failed:", refreshError);
            }
          } catch (error) {
            console.error("Error refreshing session:", error);
          }
        }
      }
    };
    
    checkSession();
  }, []);

  // 실제 배포 데이터 가져오기
  useEffect(() => {
    let isMounted = true;
    let intervalId: NodeJS.Timeout | null = null;

    const fetchDeployments = async () => {
      // GitHub 토큰 에러가 이미 발생했다면 더 이상 시도하지 않음
      if (hasTokenErrorRef.current) {
        return;
      }

      if (isMounted) {
        setLoading(true);
      }
      setError(null);
      try {
        const result = await getAllDeployments();
        
        if (!isMounted) return;

        if (result.error) {
          // GitHub 토큰 에러인 경우 폴링 중단
          if (result.error.includes("GitHub token") || result.error.includes("Unauthorized")) {
            hasTokenErrorRef.current = true; // ref 업데이트
            console.warn("GitHub token not found. Stopping deployment polling to prevent error spam.");
            if (intervalId) {
              clearInterval(intervalId);
              intervalId = null;
            }
            // 에러는 한 번만 설정
            setError(result.error);
            setDeployments([]);
            return; // 더 이상 진행하지 않음
          } else {
            // 다른 에러는 로그만 (반복 로그 방지)
            setError(result.error);
            setDeployments([]);
            
            if (!result.error.includes("GitHub token")) {
              notify('error', 'Error', result.error);
            }
          }
        } else {
          hasTokenErrorRef.current = false; // 성공하면 에러 플래그 리셋
          setDeployments(result.deployments);
          setError(null);
        }
      } catch (err: any) {
        if (!isMounted) return;
        
        const errorMessage = err.message || 'Failed to load deployments';
        
        // GitHub 토큰 에러인 경우 폴링 중단
        if (errorMessage.includes("GitHub token") || errorMessage.includes("Unauthorized")) {
          hasTokenErrorRef.current = true; // ref 업데이트
          console.warn("GitHub token error detected. Stopping deployment polling.");
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          setError(errorMessage);
          setDeployments([]);
          return;
        }
        
        setError(errorMessage);
        setDeployments([]);
        notify('error', 'Error', 'Failed to load deployments');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // 초기 로드
    fetchDeployments();

    // 30초마다 자동 새로고침 (GitHub 토큰 에러가 발생하면 자동 중단)
    intervalId = setInterval(() => {
      if (hasTokenErrorRef.current) {
        // GitHub 토큰 에러가 발생했으면 interval 정리
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
        return;
      }
      if (isMounted) {
        fetchDeployments();
      }
    }, 30000);

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [notify]); // error를 dependency에서 제거하여 무한 루프 방지

  useEffect(() => {
    if (!isStreaming || !selectedDeployment) return;

    setLogs([]);
    const logsToUse = selectedDeployment.status === "failed" ? mockLogsFailed : mockLogsSuccess;
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < logsToUse.length) {
        const newLog: LogEntry = {
          ...logsToUse[currentIndex],
          id: currentIndex,
          timestamp: new Date().toLocaleTimeString(),
        };
        setLogs((prev) => [...prev, newLog]);
        currentIndex++;
      } else {
        setIsStreaming(false);
        clearInterval(interval);
        
        // Show confetti on first successful deployment
        if (selectedDeployment.status === "success") {
          notifyDeploymentSuccess(selectedDeployment.project);
          if (!hasShownConfetti) {
            triggerConfetti();
            setHasShownConfetti(true);
          }
        } else if (selectedDeployment.status === "failed") {
          const errorLog = logsToUse.find(log => log.level === "error");
          notifyDeploymentError(selectedDeployment.project, errorLog?.message || "Build failed");
        }
      }
    }, 400);

    return () => clearInterval(interval);
  }, [isStreaming, selectedDeployment, hasShownConfetti]);

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const handleDeploymentClick = (deployment: Deployment) => {
    setSelectedDeployment(deployment);
    setLogs([]);
    setIsStreaming(true);
    notifyDeploymentStarted(deployment.project);
  };

  const handleBackToList = () => {
    setSelectedDeployment(null);
    setLogs([]);
    setIsStreaming(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (level: LogLevel) => {
    switch (level) {
      case "success":
        return "text-success";
      case "error":
        return "text-destructive";
      case "warning":
        return "text-warning";
      default:
        return "text-muted-foreground";
    }
  };

  const filteredDeployments = deployments.filter((deployment) => {
    // 숨김 목록에 있으면 제외
    if (hiddenDeployments.has(deployment.id)) {
      return false;
    }
    const matchesSearch = 
      deployment.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deployment.commit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deployment.branch.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || deployment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex-1 p-8 space-y-6">
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            <p className="text-zinc-400">Loading deployments...</p>
          </div>
        </div>
      </div>
    );
  }

  if (selectedDeployment) {
    return (
      <div className="flex-1 p-8 space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToList}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Deployments
          </Button>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link
              to={`/dashboard/project/${selectedDeployment.projectId}`}
              className="text-3xl font-bold text-white hover:text-purple-400 transition-colors"
            >
              {selectedDeployment.project}
            </Link>
          </div>
          <p className="text-zinc-400 font-mono text-sm">
            {selectedDeployment.commit}
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
            <span>Branch: {selectedDeployment.branch}</span>
            <span>•</span>
            <span>By: {selectedDeployment.actor}</span>
          </div>
        </div>

        {/* Pipeline Status */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {selectedDeployment.status === "success" ? (
                <Badge className="bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Success
                </Badge>
              ) : selectedDeployment.status === "failed" ? (
                <Badge className="bg-destructive/10 text-destructive border-destructive/20">
                  <XCircle className="w-4 h-4 mr-1" />
                  Failed
                </Badge>
              ) : (
                <Badge className="bg-warning/10 text-warning border-warning/20">
                  <Activity className="w-4 h-4 mr-1 animate-pulse" />
                  Building
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4">
              {selectedDeployment.url && (
                <a
                  href={selectedDeployment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-2 border-zinc-800">
                    <ExternalLink className="w-4 h-4" />
                    Visit Site
                  </Button>
                </a>
              )}
              <a
                href={selectedDeployment.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="gap-2 border-zinc-800">
                  <ExternalLink className="w-4 h-4" />
                  View on GitHub
                </Button>
              </a>
              <div className="flex items-center gap-2 text-zinc-400">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{selectedDeployment.duration}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {["Build", "Test", "Deploy", "Live"].map((stage, index) => (
              <div key={stage} className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  {selectedDeployment.status === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  ) : selectedDeployment.status === "failed" && index === 2 ? (
                    <XCircle className="w-5 h-5 text-destructive" />
                  ) : index < 2 ? (
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  ) : (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Activity className="w-5 h-5 text-primary" />
                    </motion.div>
                  )}
                  <span className={
                    selectedDeployment.status === "success" 
                      ? "text-success"
                      : selectedDeployment.status === "failed" && index === 2
                      ? "text-destructive"
                      : index < 2
                      ? "text-success"
                      : "text-primary font-semibold"
                  }>
                    {stage}
                  </span>
                </div>
                {index < 3 && (
                  <div className={`w-8 h-0.5 ${
                    selectedDeployment.status === "success"
                      ? "bg-success/30"
                      : index < 2
                      ? "bg-success/30"
                      : "bg-border"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Terminal Console */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-destructive/80" />
                <div className="w-3 h-3 rounded-full bg-warning/80" />
                <div className="w-3 h-3 rounded-full bg-success/80" />
              </div>
              <span className="text-sm font-mono text-muted-foreground ml-2">
                deployvibe-console
              </span>
            </div>
            <Badge variant="outline" className="text-xs">
              {isStreaming ? (
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  Streaming
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" />
                  Complete
                </span>
              )}
            </Badge>
          </div>

          <ScrollArea className="h-[500px] w-full rounded-md">
            <div 
              ref={scrollRef}
              className="bg-[#0A0A0A] p-4 rounded-md font-mono text-sm overflow-auto"
              style={{ maxHeight: "500px" }}
            >
              {logs.map((log) => (
                <div key={log.id}>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mb-1 flex gap-3"
                  >
                    <span className="text-muted-foreground text-xs">
                      {log.timestamp}
                    </span>
                    <span className={getLogColor(log.level)}>
                      {log.message}
                    </span>
                  </motion.div>
                  
                  {log.aiSuggestion && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                      className="ml-20 my-3 p-4 rounded-lg border border-primary/30 bg-primary/5 backdrop-blur-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                          <Lightbulb className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-primary">AI Suggestion</span>
                            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                              DeployVibe AI
                            </Badge>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">
                            {log.aiSuggestion}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              ))}
              {isStreaming && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="inline-block w-2 h-4 bg-primary ml-1"
                />
              )}
            </div>
          </ScrollArea>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2 text-white">Recent Deployments</h2>
        <p className="text-zinc-400">
          Track your deployment history and status
        </p>
      </div>

      {/* GitHub 토큰이 없는 경우 안내 */}
      {error && error.includes("GitHub token") && (
        <Card className="bg-yellow-500/10 border-yellow-500/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-400 mb-2">GitHub Authentication Required</h3>
                <p className="text-sm text-yellow-300/80 mb-4">
                  {error.includes("email") 
                    ? "You are logged in with email. To view deployment history, you need to log in with GitHub. Email login does not provide access to GitHub Actions data."
                    : error.includes("refreshed")
                    ? "GitHub token has been refreshed. Please refresh this page to see your deployments."
                    : "To view deployment history, you need to log in with GitHub. Please log out and sign in with GitHub to continue."}
                </p>
                {!error.includes("refreshed") && (
                  <div className="flex gap-2">
                    <Link to="/login">
                      <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
                        Login with GitHub
                      </Button>
                    </Link>
                    {error.includes("refreshed") && (
                      <Button 
                        onClick={() => window.location.reload()} 
                        variant="outline"
                        className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                      >
                        Refresh Page
                      </Button>
                    )}
                  </div>
                )}
                {error.includes("refreshed") && (
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    Refresh Page
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search projects or commits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 glass-card"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("all")}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            All
          </Button>
          <Button
            variant={statusFilter === "success" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("success")}
            className="gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Success
          </Button>
          <Button
            variant={statusFilter === "building" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("building")}
            className="gap-2"
          >
            <Activity className="w-4 h-4" />
            Building
          </Button>
          <Button
            variant={statusFilter === "failed" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("failed")}
            className="gap-2"
          >
            <XCircle className="w-4 h-4" />
            Failed
          </Button>
          <Button
            variant={statusFilter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("pending")}
            className="gap-2"
          >
            <Clock className="w-4 h-4" />
            Pending
          </Button>
        </div>
      </div>

      {/* 숨김/삭제 해제 섹션 */}
      {(hiddenDeployments.size > 0 || deletedDeployments.size > 0) && (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-4 space-y-3">
            {hiddenDeployments.size > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <EyeOff className="w-4 h-4" />
                  <span className="text-sm">
                    {hiddenDeployments.size} deployment{hiddenDeployments.size > 1 ? 's' : ''} hidden
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearHidden}
                  className="text-zinc-400 hover:text-white"
                >
                  Show Hidden
                </Button>
              </div>
            )}
            {deletedDeployments.size > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">
                    {deletedDeployments.size} deployment{deletedDeployments.size > 1 ? 's' : ''} deleted
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearDeleted}
                  className="text-zinc-400 hover:text-white"
                >
                  Restore All
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Deployments List */}
      {error && error.includes("GitHub token") ? null : filteredDeployments.length === 0 ? (
        <Card className="bg-zinc-900 border-zinc-800 p-12 text-center">
          <p className="text-zinc-400">
            {searchQuery || statusFilter !== "all" 
              ? "No deployments match your filters" 
              : hiddenDeployments.size > 0 || deletedDeployments.size > 0
              ? "All deployments are hidden or deleted. Use the buttons above to restore them."
              : "No deployments yet"}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredDeployments.map((deployment) => (
          <Card 
            key={deployment.id} 
            className="bg-zinc-900 border-zinc-800 p-6 hover:border-purple-500/50 cursor-pointer transition-all group relative"
            onClick={() => handleDeploymentClick(deployment)}
          >
            {/* 숨기기/삭제 버튼 */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button
                onClick={(e) => handleHideDeployment(deployment.id, e)}
                className="p-2 hover:bg-zinc-800 rounded-md"
                title="Hide deployment"
              >
                <EyeOff className="w-4 h-4 text-zinc-500 hover:text-yellow-400" />
              </button>
              <button
                onClick={(e) => handleDeleteDeployment(deployment, e)}
                className="p-2 hover:bg-zinc-800 rounded-md"
                title="Delete project from database"
              >
                <Trash2 className="w-4 h-4 text-zinc-500 hover:text-red-400" />
              </button>
            </div>
            <div className="flex items-center justify-between pr-20">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <Link
                    to={`/dashboard/project/${deployment.projectId}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xl font-semibold text-white hover:text-purple-400 transition-colors"
                  >
                    {deployment.project}
                  </Link>
                  {deployment.status === "success" ? (
                    <Badge className="bg-green-500/20 text-green-500 border-green-500/30">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Success
                    </Badge>
                  ) : deployment.status === "failed" ? (
                    <Badge className="bg-red-500/20 text-red-500 border-red-500/30">
                      <XCircle className="w-4 h-4 mr-1" />
                      Failed
                    </Badge>
                  ) : deployment.status === "building" ? (
                    <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                      <Activity className="w-4 h-4 mr-1 animate-pulse" />
                      Building
                    </Badge>
                  ) : (
                    <Badge className="bg-zinc-500/20 text-zinc-500 border-zinc-500/30">
                      <Clock className="w-4 h-4 mr-1" />
                      Pending
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-zinc-400 font-mono line-clamp-1">
                  {deployment.commit}
                </p>
                <div className="flex items-center gap-4 text-xs text-zinc-500">
                  <span>Branch: {deployment.branch}</span>
                  <span>•</span>
                  <span>By: {deployment.actor}</span>
                </div>
              </div>

              <div className="text-right space-y-1 ml-4">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{deployment.time}</span>
                </div>
                <p className="text-sm font-mono text-zinc-500">{deployment.duration}</p>
                {deployment.url && (
                  <a
                    href={deployment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Visit Site
                  </a>
                )}
              </div>
            </div>
          </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Deployments;
