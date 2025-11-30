"use client";

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Github, ExternalLink, Box, ArrowRight, CheckCircle2, XCircle, Clock, RefreshCw, Trash2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";
import { getStatusBadgeStyles } from "@/lib/design-system";
import { useNotifications } from "@/contexts/NotificationContext";

// 날짜 포맷팅 헬퍼
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// 상태별 배지 스타일링
const statusStyles: Record<string, string> = {
  pending: "bg-zinc-800 text-zinc-400 border-zinc-700",
  deploying: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
  deployed: "bg-green-500/20 text-green-500 border-green-500/30",
  failed: "bg-red-500/20 text-red-500 border-red-500/30",
};

// 상태별 아이콘
function getStatusIcon(status: string) {
  switch (status?.toLowerCase()) {
    case "deployed":
      return <CheckCircle2 className="w-3 h-3 mr-1" />;
    case "deploying":
      return <RefreshCw className="w-3 h-3 mr-1 animate-spin" />;
    case "failed":
      return <XCircle className="w-3 h-3 mr-1" />;
    case "pending":
    default:
      return <Clock className="w-3 h-3 mr-1" />;
  }
}

// 상태 표시 텍스트 (대문자로 시작)
function getStatusLabel(status: string) {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { notify } = useNotifications();

  const fetchProjects = async () => {
    try {
      // 1. 사용자 세션 확인
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        navigate("/login", { replace: true });
        return;
      }

      // 2. 실제 DB에서 프로젝트 목록 조회 (최신순 정렬)
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setProjects(data || []);
    } catch (error: any) {
      console.error("Error fetching projects:", error);
      notify('error', 'Error', 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [navigate, notify]);

  const handleDeleteClick = (e: React.MouseEvent, project: any) => {
    e.preventDefault();
    e.stopPropagation();
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!projectToDelete) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", projectToDelete.id);

      if (error) throw error;

      notify('success', 'Project Deleted', `"${projectToDelete.name}" has been successfully deleted.`);
      
      // 프로젝트 목록에서 제거
      setProjects(projects.filter((p) => p.id !== projectToDelete.id));
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
    } catch (error: any) {
      console.error("Error deleting project:", error);
      notify('error', 'Delete Failed', error.message || 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setProjectToDelete(null);
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            <p className="text-zinc-400">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-zinc-400 mt-2">
            Manage your deployed projects and view status.
          </p>
        </div>
        <Link to="/dashboard/new">
          <Button className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-900/20">
            <Plus className="mr-2 h-4 w-4" /> New Project
          </Button>
        </Link>
      </div>

      {/* Project Grid */}
      {(!projects || projects.length === 0) ? (
        // [Case 1] 프로젝트가 없을 때 (Empty State)
        <Card className="border-dashed border-2 bg-zinc-900/30 border-zinc-800">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <div className="bg-zinc-800 p-4 rounded-full mb-4 ring-1 ring-zinc-700">
              <Box className="w-8 h-8 text-zinc-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">No projects yet</h3>
            <p className="text-zinc-500 max-w-sm mb-8">
              Your dashboard is empty. Import a GitHub repository to deploy your first app.
            </p>
            <Link to="/dashboard/new">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white">
                Deploy First Project
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        // [Case 2] 프로젝트가 있을 때 (List View)
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="group relative">
              <Link
                to={`/dashboard/project/${project.id}`}
                className="block"
              >
                <Card className="bg-zinc-900 border-zinc-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-900/10 h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-800">
                        {/* 프레임워크 아이콘 (단순화) */}
                        {project.framework?.toLowerCase().includes("next") ? (
                          <div className="font-bold text-xs px-1 text-white">N</div> // Next.js Icon Placeholder
                        ) : (
                          <Github className="w-4 h-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant="secondary"
                          className="bg-zinc-800 text-zinc-400 hover:bg-zinc-800 border-zinc-700 text-xs"
                        >
                          {project.deploy_target || "Vercel"}
                        </Badge>
                        <Badge
                          className={`${statusStyles[project.status || "pending"]} border text-xs flex items-center`}
                        >
                          {getStatusIcon(project.status || "pending")}
                          {getStatusLabel(project.status || "pending")}
                        </Badge>
                      </div>
                    </div>
                    <CardTitle className="truncate group-hover:text-purple-400 transition-colors text-white">
                      {project.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-1 text-zinc-400">
                      {project.repo_owner}/{project.repo_name}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <div className="text-sm text-zinc-500 flex flex-col gap-2">
                      <div className="flex justify-between">
                        <span>Framework</span>
                        <span className="text-zinc-300">{project.framework || "Unknown"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created</span>
                        <span>{formatDate(project.created_at)}</span>
                      </div>
                      {project.status && (
                        <div className="flex justify-between">
                          <span>Status</span>
                          <Badge
                            variant="outline"
                            className={
                              project.status === "deployed"
                                ? "bg-green-500/20 text-green-500 border-green-500/50"
                                : project.status === "deploying"
                                ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/50"
                                : project.status === "failed"
                                ? "bg-red-500/20 text-red-500 border-red-500/50"
                                : "bg-zinc-500/20 text-zinc-500 border-zinc-500/50"
                            }
                          >
                            {project.status}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="pt-4 border-t border-zinc-800/50">
                    <div className="w-full flex items-center justify-between text-xs font-medium text-zinc-500 group-hover:text-purple-400 transition-colors">
                      View Deployments
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardFooter>
                </Card>
              </Link>
              
              {/* 삭제 버튼 (hover 시 표시) */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <MoreVertical className="w-4 h-4 text-zinc-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    className="bg-zinc-900 border-zinc-800 text-white w-40"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <DropdownMenuItem
                      className="text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteClick(e, project);
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Project
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Delete Project
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-2">
              Are you sure you want to delete <strong className="text-white">{projectToDelete?.name}</strong>? 
              <br />
              <br />
              This action cannot be undone. This will permanently delete the project from your dashboard, 
              but it will <strong className="text-yellow-400">not</strong> delete the GitHub repository or any deployments on Vercel/Netlify.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={handleDeleteCancel}
              className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
              disabled={deleting}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white border-0"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Project
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

