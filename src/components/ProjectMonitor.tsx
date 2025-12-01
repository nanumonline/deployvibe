"use client";

import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, CheckCircle2, XCircle, Clock, Play, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getProjectWorkflowStatus, type WorkflowStatus } from "@/utils/github/status";
import { redeployProject } from "@/utils/github/redeploy";
import { redeployProjectWithProgress } from "@/utils/github/redeploy-with-progress";
import { useNotifications } from "@/contexts/NotificationContext";
import { RedeployProgressDialog } from "@/components/RedeployProgressDialog";
import type { RedeployProgress, RedeployStep } from "@/utils/github/redeploy-with-progress";
import { AIErrorAnalyzer } from "@/components/AIErrorAnalyzer";
import { QuickFixDialog } from "@/components/QuickFixDialog";
import { detectMissingEnvironmentVariable } from "@/utils/github/quick-fix";
import { getWorkflowRunLogs, extractErrorFromLogs } from "@/utils/github/workflow-logs";

interface ProjectMonitorProps {
  projectId: string;
}

export function ProjectMonitor({ projectId }: ProjectMonitorProps) {
  const [status, setStatus] = useState<WorkflowStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeploying, setRedeploying] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [redeployProgress, setRedeployProgress] = useState<RedeployProgress | null>(null);
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [workflowLogs, setWorkflowLogs] = useState<string | null>(null);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quickFixOpen, setQuickFixOpen] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { notify } = useNotifications();

  // 프로젝트 정보 가져오기 (repo_owner, repo_name 필요)
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { supabase } = await import("@/utils/supabase/client");
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .eq("id", projectId)
          .single();

        if (error) throw error;
        setProject(data);
      } catch (error: any) {
        console.error("Error fetching project:", error);
        notify('error', 'Error', 'Failed to load project information');
      }
    };

    fetchProject();
  }, [projectId, notify]);

  const fetchStatus = async () => {
    if (!projectId) return;

    try {
      const result = await getProjectWorkflowStatus(projectId);
      
      if (result.error) {
        console.warn("Failed to fetch workflow status:", result.error);
        setLoading(false);
        return;
      }
      
      setStatus(result.status);
      
      // 에러 발생 시 실제 로그에서 에러 메시지 추출
      if (result.status?.conclusion === "failure" && result.status?.run_id && project) {
        fetchErrorFromLogs(result.status.run_id);
      } else {
        setErrorMessage(null);
      }
      
      setLoading(false);
    } catch (error: any) {
      console.error("Polling error", error);
      // 에러가 발생해도 로딩 상태는 해제
      setLoading(false);
    }
  };

  // 에러 발생 시 로그에서 에러 메시지 추출
  const fetchErrorFromLogs = async (runId: number) => {
    if (!project?.repo_owner || !project?.repo_name) return;
    
    setLoadingLogs(true);
    try {
      const result = await getWorkflowRunLogs(
        project.repo_owner,
        project.repo_name,
        runId
      );
      
      if (result.logs) {
        const extractedError = extractErrorFromLogs(result.logs);
        if (extractedError) {
          setErrorMessage(extractedError);
        }
        setWorkflowLogs(result.logs);
      } else if (result.error) {
        // 에러가 있는 경우에만 로그 (CORS 에러는 조용히 무시)
        if (!result.error.includes("CORS") && !result.error.includes("Access-Control")) {
          console.warn("Failed to fetch logs:", result.error);
        }
        // 로그 가져오기 실패는 무시 (GitHub Actions 링크는 여전히 제공됨)
      }
    } catch (error: any) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoadingLogs(false);
    }
  };

  // 5초마다 폴링
  useEffect(() => {
    if (!projectId) return;

    fetchStatus();
    intervalRef.current = setInterval(fetchStatus, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [projectId]);

  const handleRedeploy = async () => {
    setRedeploying(true);
    setShowProgressDialog(true);
    
    // 초기 진행 상황 설정
    const initialSteps: RedeployStep[] = [
      { id: "1", label: "Checking authentication...", status: "pending" },
      { id: "2", label: "Loading project information...", status: "pending" },
      { id: "3", label: "Finding workflow file...", status: "pending" },
      { id: "4", label: "Triggering GitHub Actions workflow...", status: "pending" },
      { id: "5", label: "Updating project status...", status: "pending" },
    ];
    setRedeployProgress({
      steps: initialSteps,
      currentStep: 0,
    });

    try {
      const result = await redeployProjectWithProgress(
        projectId,
        (progress) => {
          setRedeployProgress(progress);
        }
      );

      if (result.success) {
        notify('success', 'Redeployment Triggered', 'GitHub Actions workflow has been re-triggered.');
        
        // 진행 완료 후 약간의 지연을 두고 다이얼로그 닫기
        setTimeout(() => {
          setShowProgressDialog(false);
          setRedeployProgress(null);
          // 잠시 후 상태 갱신
          setTimeout(() => {
            fetchStatus();
          }, 1000);
        }, 1000);
      } else {
        // 에러 발생 시 다이얼로그는 유지 (사용자가 에러를 확인할 수 있도록)
        notify('error', 'Redeploy Failed', result.error || 'Failed to trigger redeployment.');
      }
    } catch (error: any) {
      console.error("Redeploy error:", error);
      notify('error', 'Redeploy Failed', error.message || 'An unexpected error occurred.');
      
      // 에러 발생 시 진행 상황 업데이트
      if (redeployProgress) {
        setRedeployProgress({
          ...redeployProgress,
          error: error.message || 'An unexpected error occurred.',
        });
      }
    } finally {
      setRedeploying(false);
      // 에러가 없는 경우에만 다이얼로그 닫기 (에러가 있으면 사용자가 확인할 수 있도록 유지)
      if (!redeployProgress?.error) {
        // 성공 시에는 이미 setTimeout으로 닫혔을 것
      }
    }
  };

  const handleCloseProgressDialog = () => {
    setShowProgressDialog(false);
    setRedeployProgress(null);
  };

  // 상태에 따른 색상 및 아이콘 결정
  const getStatusColor = () => {
    if (status?.status === "in_progress" || status?.status === "queued" || status?.status === "waiting" || status?.status === "requested") {
      return "text-yellow-500";
    }
    if (status?.conclusion === "success") return "text-green-500";
    if (status?.conclusion === "failure") return "text-red-500";
    return "text-zinc-500";
  };

  const getStatusBadgeColor = () => {
    if (status?.status === "in_progress" || status?.status === "queued" || status?.status === "waiting" || status?.status === "requested") {
      return "bg-yellow-500";
    }
    if (status?.conclusion === "success") return "bg-green-500";
    if (status?.conclusion === "failure") return "bg-red-500";
    return "bg-zinc-500";
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDuration = (startedAt: string | null, completedAt: string | null) => {
    if (!startedAt || !completedAt) return "";
    const start = new Date(startedAt).getTime();
    const end = new Date(completedAt).getTime();
    const seconds = Math.floor((end - start) / 1000);
    if (seconds < 60) return `${seconds}s`;
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  };

  return (
    <div className="space-y-6">
      <Card className="bg-zinc-900 border-zinc-800 shadow-xl overflow-hidden">
        <CardHeader className="bg-zinc-950/50 border-b border-zinc-800 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle className="text-lg flex items-center gap-2">
                Deployment Status
                {/* Status Badge */}
                {status?.conclusion === "success" ? (
                  <Badge className="bg-green-500/20 text-green-500 border-green-500/30">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Success
                  </Badge>
                ) : status?.conclusion === "failure" ? (
                  <Badge className="bg-red-500/20 text-red-500 border-red-500/30">
                    <XCircle className="w-3 h-3 mr-1" /> Failed
                  </Badge>
                ) : (status?.status === "in_progress" || status?.status === "queued" || status?.status === "waiting" || status?.status === "requested") ? (
                  <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Building
                  </Badge>
                ) : (
                  <Badge className="bg-zinc-500/20 text-zinc-500 border-zinc-500/30">
                    <Clock className="w-3 h-3 mr-1" /> Pending
                  </Badge>
                )}
              </CardTitle>
            </div>

            <div className="flex items-center gap-4">
              {project && status?.production_url && status?.conclusion === "success" && (
                <a href={status.production_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 border-zinc-800">
                    <ExternalLink className="w-4 h-4" />
                    Visit Site
                  </Button>
                </a>
              )}
              {status?.html_url && (
                <a href={status.html_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 border-zinc-800">
                    <ExternalLink className="w-4 h-4" />
                    View on GitHub
                  </Button>
                </a>
              )}
              {status?.duration && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{status.duration}</span>
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Stages */}
          {status && (
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-zinc-800">
              {["Build", "Test", "Deploy", "Live"].map((stage, index) => {
                const isSuccess = status.conclusion === "success" || 
                  (status.conclusion === "failure" && index < 2);
                const isFailed = status.conclusion === "failure" && index === 2;
                const isInProgress = (status.status === "in_progress" || status.status === "queued") && index === 2;
                const isPending = !status.status || (index > 2 && status.conclusion !== "success");

                return (
                  <div key={stage} className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      {isSuccess ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : isFailed ? (
                        <XCircle className="w-5 h-5 text-red-500" />
                      ) : isInProgress ? (
                        <RefreshCw className="w-5 h-5 text-yellow-500 animate-spin" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-zinc-600" />
                      )}
                      <span className={
                        isSuccess 
                          ? "text-green-500"
                          : isFailed
                          ? "text-red-500"
                          : isInProgress
                          ? "text-yellow-500 font-semibold"
                          : "text-zinc-500"
                      }>
                        {stage}
                      </span>
                    </div>
                    {index < 3 && (
                      <div className={`w-8 h-0.5 ${
                        isSuccess
                          ? "bg-green-500/30"
                          : isFailed && index < 2
                          ? "bg-green-500/30"
                          : "bg-zinc-700"
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {/* Terminal View */}
          <div className="bg-[#0c0c0e] font-mono text-sm min-h-[300px] p-6">
            {loading ? (
              <div className="text-zinc-500 animate-pulse">Connecting to GitHub Actions stream...</div>
            ) : (
              <ScrollArea className="h-[300px]">
                <div className="space-y-3 pr-4">
                  <div className="flex items-center gap-2 text-zinc-400 border-b border-zinc-800 pb-2 mb-4">
                    <Clock className="w-4 h-4" />
                    Last update: {new Date().toLocaleTimeString("ko-KR")}
                    {status?.commit_msg && (
                      <span className="ml-auto text-xs truncate max-w-[300px]">
                        Commit: {status.commit_msg}
                      </span>
                    )}
                  </div>

                  {/* Steps List */}
                  {status?.steps && status.steps.length > 0 ? (
                    status.steps.map((step, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-4 text-center shrink-0">
                          {step.status === "completed" && step.conclusion === "success" && (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          )}
                          {step.status === "completed" && step.conclusion === "failure" && (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                          {(step.status === "in_progress" || step.status === "queued") && (
                            <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />
                          )}
                          {step.status === "waiting" && (
                            <div className="w-2 h-2 bg-zinc-700 rounded-full mx-auto" />
                          )}
                        </div>
                        <span
                          className={`${
                            step.status === "in_progress"
                              ? "text-yellow-100 font-bold"
                              : step.conclusion === "failure"
                              ? "text-red-300"
                              : "text-zinc-400"
                          }`}
                        >
                          {step.name}
                        </span>
                        <span className="text-zinc-600 text-xs ml-auto shrink-0">
                          {step.status === "completed" ? "Done" : step.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-zinc-500">Waiting for workflow logs...</div>
                  )}

                  {/* Duration and Status Info */}
                  {status?.duration && (
                    <div className="mt-4 pt-4 border-t border-zinc-800 text-zinc-500 text-xs">
                      Duration: {status.duration}
                    </div>
                  )}
                </div>
              </ScrollArea>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Success Banner */}
      {status?.conclusion === "success" && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
              <div>
                <h3 className="font-semibold text-green-100">Deployment Successful!</h3>
                <p className="text-green-300/70 text-sm">
                  {status.production_url ? (
                    <>
                      Your app is live at{" "}
                      <span className="font-mono text-xs bg-green-900/50 px-1 rounded">
                        {status.production_url}
                      </span>
                    </>
                  ) : (
                    "Your app should be live on Vercel."
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {(status.production_url || project?.deployment_url) && (
                <a
                  href={status.production_url || project?.deployment_url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    // URL이 추측된 것일 수 있으므로, 404 에러 발생 시 사용자에게 알림
                    // 브라우저가 자동으로 404를 보여주지만, 사용자가 알 수 있도록 함
                  }}
                >
                  <Button className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-900/20">
                    Visit Live Site 🚀
                  </Button>
                </a>
              )}
              {project?.repo_owner && project?.repo_name && (
                <a
                  href={`https://vercel.com/${project.repo_owner}/${project.repo_name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Vercel Dashboard
                  </Button>
                </a>
              )}
            </div>
          </div>
          {/* 경고 메시지: URL이 추측된 것일 수 있음 */}
          {status.production_url && (
            <div className="mt-3 pt-3 border-t border-green-500/20">
              <p className="text-xs text-yellow-400/80 flex items-center gap-2">
                <span>⚠️</span>
                <span>
                  If you see a 404 error, the deployment URL may be estimated. 
                  Please check your Vercel dashboard for the actual deployment URL.
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Failure Banner - Enhanced */}
      {status?.conclusion === "failure" && (
        <Card className="bg-red-500/10 border-red-500/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <XCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-100 mb-2">Deployment Failed</h3>
                {errorMessage ? (
                  <div 
                    className={`p-3 bg-red-900/20 border border-red-500/30 rounded-lg mb-3 ${
                      detectMissingEnvironmentVariable(errorMessage) && project?.repo_owner && project?.repo_name
                        ? "hover:bg-red-900/30 transition-colors cursor-pointer group"
                        : ""
                    }`}
                    onClick={() => {
                      // 환경 변수 에러인 경우 Quick Fix 열기
                      if (detectMissingEnvironmentVariable(errorMessage) && project?.repo_owner && project?.repo_name) {
                        setQuickFixOpen(true);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-red-200 text-sm font-mono break-words flex-1">
                        {project?.repo_name}: {errorMessage}
                      </p>
                      {detectMissingEnvironmentVariable(errorMessage) && project?.repo_owner && project?.repo_name && (
                        <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-500/50 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-xs">
                          💡 Click to Quick Fix
                        </Badge>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-red-300/70 text-sm mb-3">
                    Check GitHub Actions for detailed error logs.
                  </p>
                )}
                <div className="flex gap-2 flex-wrap">
                  {status?.html_url && (
                    <a href={status.html_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="border-red-500/50 hover:bg-red-500/20 text-red-300">
                        View Logs on GitHub <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  )}
                  {project && status?.run_id && (
                    <AIErrorAnalyzer
                      errorMessage={errorMessage || `Deployment failed. Workflow Run ID: ${status.run_id}`}
                      projectId={projectId}
                      runId={status.run_id}
                      context={{
                        framework: project.framework,
                        deployTarget: project.deploy_target,
                        repositoryUrl: project.repo_owner && project.repo_name 
                          ? `https://github.com/${project.repo_owner}/${project.repo_name}`
                          : undefined,
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Redeploy Progress Dialog */}
      {redeployProgress && (
        <RedeployProgressDialog
          open={showProgressDialog}
          steps={redeployProgress.steps}
          currentStep={redeployProgress.currentStep}
          error={redeployProgress.error}
          onClose={handleCloseProgressDialog}
          projectId={projectId}
          context={
            project
              ? {
                  framework: project.framework,
                  deployTarget: project.deploy_target,
                  repositoryUrl: project.repo_owner && project.repo_name
                    ? `https://github.com/${project.repo_owner}/${project.repo_name}`
                    : undefined,
                }
              : undefined
          }
        />
      )}

      {/* Quick Fix Dialog */}
      {project?.repo_owner && project?.repo_name && errorMessage && (
        <QuickFixDialog
          open={quickFixOpen}
          onOpenChange={setQuickFixOpen}
          errorMessage={errorMessage}
          owner={project.repo_owner}
          repo={project.repo_name}
          onFixComplete={() => {
            // Quick Fix 완료 후 상태 새로고침
            fetchStatus();
            notify("success", "Quick Fix Applied", "Environment variable has been added. You can now redeploy.");
          }}
        />
      )}
    </div>
  );
}

