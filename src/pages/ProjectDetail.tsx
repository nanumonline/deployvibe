import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Github, ExternalLink, RefreshCw, Clock, CheckCircle2, XCircle, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/utils/supabase/client";
import { useNotifications } from "@/contexts/NotificationContext";
import { getProjectWorkflowStatus, mapWorkflowStatusToProjectStatus, type WorkflowStatus } from "@/utils/github/status";
import { redeployProject } from "@/utils/github/redeploy";
import { redeployProjectWithProgress } from "@/utils/github/redeploy-with-progress";
import { RedeployProgressDialog } from "@/components/RedeployProgressDialog";
import type { RedeployProgress, RedeployStep } from "@/utils/github/redeploy-with-progress";
import { ProjectMonitor } from "@/components/ProjectMonitor";
import { ProjectHeader } from "@/components/ProjectHeader";
import { ProjectSettings } from "@/components/ProjectSettings";
import { ProjectDomains } from "@/components/ProjectDomains";
import { ProjectCommits } from "@/components/ProjectCommits";
import { ProjectPreviews } from "@/components/ProjectPreviews";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notify } = useNotifications();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [redeploying, setRedeploying] = useState(false);
  const [redeployProgress, setRedeployProgress] = useState<RedeployProgress | null>(null);
  const [showProgressDialog, setShowProgressDialog] = useState(false);

  useEffect(() => {
    if (!id) {
      navigate("/dashboard");
      return;
    }

    fetchProject();
    fetchWorkflowStatus();
  }, [id, navigate]);

  // 주기적으로 워크플로우 상태 업데이트 (30초마다)
  useEffect(() => {
    if (!id || !project) return;

    const interval = setInterval(() => {
      fetchWorkflowStatus();
    }, 30000); // 30초마다 업데이트

    return () => clearInterval(interval);
  }, [id, project]);

  const fetchProject = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      if (!data) {
        notify('error', 'Project Not Found', 'The project you are looking for does not exist.');
        navigate("/dashboard");
        return;
      }

      setProject(data);
    } catch (error: any) {
      console.error("Error fetching project:", error);
      notify('error', 'Error', error.message || 'Failed to load project');
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflowStatus = async () => {
    if (!id) return;

    try {
      setStatusLoading(true);
      const result = await getProjectWorkflowStatus(id);

      if (result.error) {
        console.warn("Failed to fetch workflow status:", result.error);
        // 에러는 무시하고 계속 진행 (워크플로우가 아직 없을 수 있음)
        return;
      }

      if (result.status) {
        setWorkflowStatus(result.status);

        // 프로젝트 상태 업데이트 (워크플로우 상태에 따라)
        const newStatus = mapWorkflowStatusToProjectStatus(result.status);
        if (project && project.status !== newStatus) {
          // Supabase에 상태 업데이트 (선택사항)
          await supabase
            .from("projects")
            .update({ status: newStatus })
            .eq("id", id);

          // 로컬 상태도 업데이트
          setProject({ ...project, status: newStatus });
        }
      }
    } catch (error: any) {
      console.error("Error fetching workflow status:", error);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchProject(), fetchWorkflowStatus()]);
    setRefreshing(false);
    notify('success', 'Refreshed', 'Project information has been updated.');
  };

  const handleRedeploy = async () => {
    if (!id) return;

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
        id,
        (progress) => {
          setRedeployProgress(progress);
        }
      );

      if (result.success) {
        notify('success', 'Deployment Triggered', result.message || 'Workflow has been triggered successfully.');
        
        // 프로젝트 상태 업데이트
        if (project) {
          setProject({ ...project, status: "deploying" });
        }

        // 진행 완료 후 약간의 지연을 두고 다이얼로그 닫기
        setTimeout(() => {
          setShowProgressDialog(false);
          setRedeployProgress(null);
          // 잠시 후 워크플로우 상태 조회
          setTimeout(() => {
            fetchWorkflowStatus();
          }, 1000);
        }, 1000);
      } else {
        notify('error', 'Deployment Failed', result.error || 'Failed to trigger deployment.');
        // 에러 발생 시 다이얼로그는 유지 (사용자가 에러를 확인할 수 있도록)
      }
    } catch (error: any) {
      console.error("Redeploy error:", error);
      notify('error', 'Error', error.message || 'An error occurred while triggering deployment.');
      
      // 에러 발생 시 진행 상황 업데이트
      if (redeployProgress) {
        setRedeployProgress({
          ...redeployProgress,
          error: error.message || 'An unexpected error occurred.',
        });
      }
    } finally {
      setRedeploying(false);
    }
  };

  const handleCloseProgressDialog = () => {
    setShowProgressDialog(false);
    setRedeployProgress(null);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "Just now";
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "deployed":
        return (
          <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-none">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Deployed
          </Badge>
        );
      case "deploying":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-none">
            <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> Deploying
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30 border-none">
            <XCircle className="w-3 h-3 mr-1" /> Failed
          </Badge>
        );
      case "pending":
      default:
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-none">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-zinc-400">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center">
        <div className="text-red-500 mb-4">Project not found 😢</div>
        <Link to="/dashboard">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const handleProjectUpdate = (updatedProject: any) => {
    setProject(updatedProject);
  };

  return (
    <div className="flex flex-col h-full space-y-8 p-8 max-w-6xl mx-auto">
      {/* 헤더 영역 (프로젝트 이름, 링크 등) */}
      <ProjectHeader project={project} onRefresh={handleRefresh} refreshing={refreshing} />

      {/* 탭 분리: 모니터링 vs 설정 vs 도메인 */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Overview & Deployments
          </TabsTrigger>
          <TabsTrigger value="commits" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Commits
          </TabsTrigger>
          <TabsTrigger value="preview" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Preview
          </TabsTrigger>
          <TabsTrigger value="domains" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Domains
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Settings
          </TabsTrigger>
        </TabsList>

        {/* 탭 1: 기존 모니터링 화면 */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <ProjectMonitor projectId={project.id} />
            </div>

            {/* 우측 정보 카드 */}
            <div className="space-y-6">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Framework</span>
                    <span className="font-medium text-zinc-300">{project.framework}</span>
                  </div>
                  <Separator className="bg-zinc-800" />
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Target</span>
                    <span className="font-medium capitalize text-zinc-300">{project.deploy_target || "vercel"}</span>
                  </div>
                  <Separator className="bg-zinc-800" />
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Branch</span>
                    <span className="font-medium font-mono text-xs text-zinc-300">{project.default_branch || "main"}</span>
                  </div>
                  <Separator className="bg-zinc-800" />
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Created</span>
                    <span className="font-medium text-zinc-300">{formatDate(project.created_at)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/10 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-purple-400">Deployment Workflow</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-zinc-400 space-y-3">
                  <div>
                    <p className="font-medium text-purple-300 mb-1">🚀 자동 배포 (추천)</p>
                    <p className="text-xs">GitHub에 push하면 자동으로 Vercel에 배포됩니다.</p>
                  </div>
                  <div>
                    <p className="font-medium text-purple-300 mb-1">🔄 수동 재배포</p>
                    <p className="text-xs">Redeploy 버튼으로 최신 커밋을 즉시 재배포할 수 있습니다.</p>
                  </div>
                  <div>
                    <p className="font-medium text-purple-300 mb-1">📝 특정 버전 배포</p>
                    <p className="text-xs">Commits 탭에서 원하는 커밋을 선택하여 배포할 수 있습니다.</p>
                  </div>
                  <div>
                    <p className="font-medium text-purple-300 mb-1">🌐 커스텀 도메인</p>
                    <p className="text-xs">Domains 탭에서 도메인을 추가하고 DNS를 설정하세요.</p>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-purple-500/10 border-purple-500/50 text-purple-400 hover:bg-purple-500/20"
                    onClick={handleRedeploy}
                    disabled={redeploying || !project}
                  >
                    <Play className={`w-4 h-4 mr-2 ${redeploying ? 'animate-spin' : ''}`} />
                    {redeploying ? 'Triggering...' : 'Redeploy'}
                  </Button>
                  <Link to={`https://github.com/${project.repo_owner}/${project.repo_name}/actions`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full justify-start border-zinc-800">
                      <Github className="w-4 h-4 mr-2" />
                      View GitHub Actions
                    </Button>
                  </Link>
                  <Link to={project.repo_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full justify-start border-zinc-800">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open Repository
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* 탭 2: 커밋 히스토리 */}
        <TabsContent value="commits" className="mt-6">
          <ProjectCommits projectId={project.id} />
        </TabsContent>

        {/* 탭 3: 프리뷰 배포 */}
        <TabsContent value="preview" className="mt-6">
          <ProjectPreviews
            projectId={project.id}
            projectName={project.name}
            defaultBranch={project.default_branch || "main"}
            repoOwner={project.repo_owner}
            repoName={project.repo_name}
            deployTarget={project.deploy_target}
          />
        </TabsContent>

        {/* 탭 4: 도메인 관리 */}
        <TabsContent value="domains" className="mt-6">
          <ProjectDomains project={project} onUpdate={handleProjectUpdate} />
        </TabsContent>

        {/* 탭 4: 설정 (수정/삭제) */}
        <TabsContent value="settings" className="mt-6">
          <ProjectSettings project={project} onUpdate={handleProjectUpdate} />
        </TabsContent>
      </Tabs>

      {/* Redeploy Progress Dialog */}
      {redeployProgress && (
        <RedeployProgressDialog
          open={showProgressDialog}
          steps={redeployProgress.steps}
          currentStep={redeployProgress.currentStep}
          error={redeployProgress.error}
          onClose={handleCloseProgressDialog}
          projectId={id}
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
    </div>
  );
}

