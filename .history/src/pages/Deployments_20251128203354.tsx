import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, CheckCircle2, XCircle, Clock, ArrowLeft, ExternalLink, Lightbulb, Search, Filter, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useNotifications } from "@/contexts/NotificationContext";
import { getAllDeployments, type Deployment } from "@/utils/github/deployments";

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
  const scrollRef = useRef<HTMLDivElement>(null);
  const { notifyDeploymentStarted, notifyDeploymentSuccess, notifyDeploymentError, notify } = useNotifications();

  const [error, setError] = useState<string | null>(null);

  // 실제 배포 데이터 가져오기
  useEffect(() => {
    const fetchDeployments = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getAllDeployments();
        
        if (result.error) {
          console.error("Failed to fetch deployments:", result.error);
          setError(result.error);
          setDeployments([]);
          
          // GitHub 토큰이 없는 경우 에러 알림은 표시하지 않음 (UI에서 처리)
          if (!result.error.includes("GitHub token")) {
            notify('error', 'Error', result.error);
          }
        } else {
          setDeployments(result.deployments);
          setError(null);
        }
      } catch (error: any) {
        console.error("Error fetching deployments:", error);
        setError(error.message || 'Failed to load deployments');
        setDeployments([]);
        notify('error', 'Error', 'Failed to load deployments');
      } finally {
        setLoading(false);
      }
    };

    fetchDeployments();

    // 30초마다 자동 새로고침 (에러가 없을 때만)
    const interval = setInterval(() => {
      if (!error || !error.includes("GitHub token")) {
        fetchDeployments();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [notify, error]);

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
                  To view deployment history, you need to log in with GitHub. Email login does not provide access to GitHub Actions data.
                </p>
                <Link to="/login">
                  <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
                    Login with GitHub
                  </Button>
                </Link>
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
      ) : null}

      {/* Deployments List */}
      {error && error.includes("GitHub token") ? null : filteredDeployments.length === 0 ? (
        <Card className="glass-card p-12 text-center">
          <p className="text-muted-foreground">
            {searchQuery || statusFilter !== "all" 
              ? "No deployments match your filters" 
              : "No deployments yet"}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredDeployments.map((deployment) => (
          <Card 
            key={deployment.id} 
            className="bg-zinc-900 border-zinc-800 p-6 hover:border-purple-500/50 cursor-pointer transition-all"
            onClick={() => handleDeploymentClick(deployment)}
          >
            <div className="flex items-center justify-between">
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
