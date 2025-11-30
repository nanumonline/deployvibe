import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Github, ExternalLink, RefreshCw, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/utils/supabase/client";
import { useNotifications } from "@/contexts/NotificationContext";
import { getProjectWorkflowStatus, mapWorkflowStatusToProjectStatus, type WorkflowStatus } from "@/utils/github/status";
import { redeployProject } from "@/utils/github/redeploy";
import { ProjectMonitor } from "@/components/ProjectMonitor";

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
    try {
      const result = await redeployProject(id);

      if (result.success) {
        notify('success', 'Deployment Triggered', result.message || 'Workflow has been triggered successfully.');
        
        // 프로젝트 상태 업데이트
        if (project) {
          setProject({ ...project, status: "deploying" });
        }

        // 잠시 후 워크플로우 상태 조회 (워크플로우가 시작될 시간을 줌)
        setTimeout(() => {
          fetchWorkflowStatus();
        }, 2000);
      } else {
        notify('error', 'Deployment Failed', result.error || 'Failed to trigger deployment.');
      }
    } catch (error: any) {
      console.error("Redeploy error:", error);
      notify('error', 'Error', error.message || 'An error occurred while triggering deployment.');
    } finally {
      setRedeploying(false);
    }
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

  const githubActionsUrl = `https://github.com/${project.repo_owner}/${project.repo_name}/actions`;

  return (
    <div className="flex flex-col h-full space-y-8 p-8 max-w-6xl mx-auto">
      {/* --- Header --- */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span className="text-zinc-300">{project.name}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            {project.name}
            <Badge variant="outline" className="border-purple-500/50 text-purple-400 bg-purple-500/10">
              {project.framework}
            </Badge>
          </h1>
        </div>
        <div className="flex gap-3">
          <Link to={project.repo_url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline">
              <Github className="w-4 h-4 mr-2" /> Repository
            </Button>
          </Link>
          <Link to={githubActionsUrl} target="_blank" rel="noopener noreferrer">
            <Button className="bg-white text-black hover:bg-zinc-200">
              Check Build Status <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>
      <Separator className="bg-zinc-800" />

      {/* --- Main Content --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Deployment Status */}
        <div className="lg:col-span-2 space-y-6">
          <ProjectMonitor projectId={project.id} />
        </div>

        {/* Right: Project Info */}
        <div className="space-y-6">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Framework</span>
                <span className="font-medium">{project.framework}</span>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex justify-between">
                <span className="text-zinc-500">Target</span>
                <span className="font-medium capitalize">{project.deploy_target || "vercel"}</span>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex justify-between">
                <span className="text-zinc-500">Branch</span>
                <span className="font-medium font-mono text-xs">{project.default_branch || "main"}</span>
              </div>
              <Separator className="bg-zinc-800" />
              <div className="flex justify-between">
                <span className="text-zinc-500">Created</span>
                <span className="font-medium">{formatDate(project.created_at)}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/10 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-purple-400">Next Step</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-zinc-400">
              {project.status === "pending" || project.status === "deploying" ? (
                <p>Once the build finishes on GitHub, your deployment URL will appear here.</p>
              ) : project.status === "deployed" && project.deployment_url ? (
                <p>Your application is live! Click the deployment URL above to view it.</p>
              ) : project.status === "failed" ? (
                <p>Deployment failed. Check GitHub Actions for error details and try again.</p>
              ) : (
                <p>Monitor your deployment status in GitHub Actions.</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start bg-purple-500/10 border-purple-500/50 text-purple-400 hover:bg-purple-500/20"
                onClick={handleRedeploy}
                disabled={redeploying || !project}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${redeploying ? 'animate-spin' : ''}`} />
                {redeploying ? 'Triggering...' : 'Redeploy'}
              </Button>
              <Link to={githubActionsUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full justify-start">
                  <Github className="w-4 h-4 mr-2" />
                  View GitHub Actions
                </Button>
              </Link>
              <Link to={project.repo_url} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full justify-start">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Repository
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

