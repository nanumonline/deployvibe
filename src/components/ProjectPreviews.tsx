import { useState, useEffect } from "react";
import { Eye, ExternalLink, Trash2, Clock, CheckCircle2, XCircle, Loader2, Copy, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNotifications } from "@/contexts/NotificationContext";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getPreviews, deletePreview, createPreview, type PreviewDeployment } from "@/utils/preview/preview";
import { triggerPreviewDeployment } from "@/utils/github/preview-deploy";
import { checkPreviewStatus } from "@/utils/preview/check-status";
import { supabase } from "@/utils/supabase/client";

interface ProjectPreviewsProps {
  projectId: string;
  projectName: string;
  defaultBranch?: string;
  repoOwner?: string;
  repoName?: string;
  deployTarget?: string;
}

export function ProjectPreviews({ projectId, projectName, defaultBranch = "main" }: ProjectPreviewsProps) {
  const [previews, setPreviews] = useState<PreviewDeployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [projectDeploymentUrl, setProjectDeploymentUrl] = useState<string | null>(null);
  const { notify } = useNotifications();

  useEffect(() => {
    fetchPreviews();
    fetchProjectDeploymentUrl();
  }, [projectId]);

  const fetchProjectDeploymentUrl = async () => {
    try {
      const { data } = await supabase
        .from("projects")
        .select("deployment_url")
        .eq("id", projectId)
        .single();
      
      if (data?.deployment_url) {
        setProjectDeploymentUrl(data.deployment_url);
      }
    } catch (error) {
      console.error("Error fetching project deployment URL:", error);
    }
  };

  // deploying 또는 building 상태의 프리뷰를 주기적으로 확인
  useEffect(() => {
    const deployingPreviews = previews.filter(
      (p) => p.status === "deploying" || p.status === "building" || p.status === "pending"
    );

    if (deployingPreviews.length === 0) {
      return;
    }

    // 첫 확인은 즉시 실행
    const checkStatuses = async () => {
      let hasUpdate = false;
      for (const preview of deployingPreviews) {
        try {
          const result = await checkPreviewStatus(preview);
          if (result.updated) {
            hasUpdate = true;
          }
        } catch (error) {
          console.error("Error checking preview status:", error);
        }
      }
      
      // 상태가 업데이트되었으면 목록 다시 가져오기
      if (hasUpdate) {
        fetchPreviews();
      }
    };

    checkStatuses();

    // 그 다음부터는 10초마다 확인
    const interval = setInterval(() => {
      checkStatuses();
    }, 10000); // 10초마다 확인

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previews, projectId]);

  const fetchPreviews = async () => {
    try {
      setLoading(true);
      const data = await getPreviews(projectId);
      setPreviews(data);
    } catch (error: any) {
      console.error("Error fetching previews:", error);
      notify('error', 'Error', 'Failed to load preview deployments');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePreview = async () => {
    try {
      setCreating(true);
      
      // 1. DB에 프리뷰 레코드 생성
      const result = await createPreview({
        projectId,
        projectName,
        branch: defaultBranch,
      });

      if (result.success && result.preview) {
        // 2. GitHub Actions로 프리뷰 배포 트리거
        const deployResult = await triggerPreviewDeployment(projectId);
        
        if (deployResult.success) {
          notify('success', 'Preview Created', 'Preview deployment is being created. It will be available shortly.');
          await fetchPreviews();
        } else {
          notify('warning', 'Preview Partially Created', 'Preview record created but deployment trigger failed. You can retry later.');
          await fetchPreviews();
        }
      } else {
        notify('error', 'Preview Failed', result.error || 'Failed to create preview deployment');
      }
    } catch (error: any) {
      console.error("Error creating preview:", error);
      notify('error', 'Error', error.message || 'Failed to create preview deployment');
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePreview = async (previewId: string) => {
    try {
      const success = await deletePreview(previewId);
      if (success) {
        notify('success', 'Preview Deleted', 'Preview deployment has been deleted');
        await fetchPreviews();
      } else {
        notify('error', 'Delete Failed', 'Failed to delete preview deployment');
      }
    } catch (error: any) {
      console.error("Error deleting preview:", error);
      notify('error', 'Error', error.message || 'Failed to delete preview deployment');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "ready":
        return (
          <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-none">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Ready
          </Badge>
        );
      case "building":
      case "deploying":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-none">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" /> {status === "building" ? "Building" : "Deploying"}
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30 border-none">
            <XCircle className="w-3 h-3 mr-1" /> Failed
          </Badge>
        );
      case "expired":
        return (
          <Badge className="bg-zinc-500/20 text-zinc-500 hover:bg-zinc-500/30 border-none">
            <Clock className="w-3 h-3 mr-1" /> Expired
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

  const formatDate = (dateString: string) => {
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

  const formatExpiresAt = (expiresAt: string | undefined) => {
    if (!expiresAt) return "Never";
    const date = new Date(expiresAt);
    const now = new Date();
    if (date < now) return "Expired";
    
    const diffInDays = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffInDays < 1) return "Expires today";
    if (diffInDays === 1) return "Expires tomorrow";
    return `Expires in ${diffInDays} days`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 및 액션 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Preview Deployments</h2>
          <p className="text-zinc-400 text-sm mt-1">
            배포 전에 사이트를 미리 확인할 수 있습니다.
          </p>
        </div>
        <Button
          onClick={handleCreatePreview}
          disabled={creating}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          {creating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 mr-2" />
              Create Preview
            </>
          )}
        </Button>
      </div>

      {/* 프리뷰 목록 */}
      {previews.length === 0 ? (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Eye className="w-12 h-12 text-zinc-600 mb-4" />
            <h3 className="text-lg font-semibold text-zinc-300 mb-2">No Preview Deployments</h3>
            <p className="text-zinc-500 text-sm text-center mb-6">
              Create a preview deployment to test your site before going live.
            </p>
            <Button
              onClick={handleCreatePreview}
              disabled={creating}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Create Preview
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {previews.map((preview) => (
            <Card
              key={preview.id}
              className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg text-white">Preview Deployment</CardTitle>
                      {getStatusBadge(preview.status)}
                    </div>
                    <CardDescription className="flex items-center gap-2 mt-2">
                      <code className="text-purple-300 font-mono text-sm bg-purple-500/10 px-2 py-1 rounded break-all">
                        {preview.preview_url}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 flex-shrink-0"
                        onClick={() => {
                          navigator.clipboard.writeText(preview.preview_url);
                          notify('success', 'Copied!', 'Preview URL copied to clipboard');
                        }}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </CardDescription>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10 flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="sm:max-w-[500px]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Preview?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this preview deployment? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeletePreview(preview.id)}
                          className="bg-red-600 hover:bg-red-700 text-white border-0"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-zinc-500">Branch:</span>
                    <span className="ml-2 font-mono text-zinc-300">{preview.branch}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Created:</span>
                    <span className="ml-2 text-zinc-300">{formatDate(preview.created_at)}</span>
                  </div>
                  {preview.commit_sha && (
                    <div>
                      <span className="text-zinc-500">Commit:</span>
                      <code className="ml-2 text-xs font-mono text-zinc-300 bg-zinc-800 px-1 rounded">
                        {preview.commit_sha.substring(0, 7)}
                      </code>
                    </div>
                  )}
                  <div>
                    <span className="text-zinc-500">Expires:</span>
                    <span className="ml-2 text-zinc-300">{formatExpiresAt(preview.expires_at)}</span>
                  </div>
                </div>
                
                {preview.deployment_url && (
                  <div className="pt-3 border-t border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 text-sm">Deployment URL:</span>
                      <a
                        href={preview.deployment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1 break-all"
                      >
                        {preview.deployment_url}
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                  </div>
                )}

                {preview.status === "ready" && (
                  <div className="pt-3 border-t border-zinc-800 space-y-2">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 bg-purple-500/10 border-purple-500/50 text-purple-400 hover:bg-purple-500/20"
                        onClick={() => {
                          // nanum.online 프리뷰 URL 우선 사용 (실제 서비스 도메인)
                          // fallback으로 deployment_url 사용
                          const actualUrl = preview.preview_url || preview.deployment_url || projectDeploymentUrl;
                          if (actualUrl) {
                            window.open(actualUrl, '_blank');
                          } else {
                            // URL이 없으면 안내 메시지
                            notify('warning', 'Preview URL Not Available', '프리뷰 배포 URL이 아직 준비되지 않았습니다. 배포 상태를 확인해주세요.');
                          }
                        }}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Preview
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 bg-green-500/10 border-green-500/50 text-green-400 hover:bg-green-500/20"
                        onClick={() => {
                          // Overview 탭으로 이동하여 실제 배포 진행
                          window.location.href = `/dashboard/project/${projectId}?tab=overview`;
                        }}
                      >
                        <Rocket className="w-4 h-4 mr-2" />
                        Deploy to Production
                      </Button>
                    </div>
                  </div>
                )}

                {preview.error_message && (
                  <div className="pt-3 border-t border-zinc-800">
                    <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                      <p className="text-red-400 text-sm font-semibold mb-1">Error:</p>
                      <p className="text-red-300 text-xs">{preview.error_message}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 가이드 카드 */}
      <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/10 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-purple-400">Preview Deployment Guide</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-zinc-400 space-y-3">
          <div>
            <p className="font-medium text-purple-300 mb-1">👁️ 프리뷰 배포란?</p>
            <p className="text-xs">배포 전에 사이트를 미리 확인할 수 있는 임시 배포 환경입니다.</p>
          </div>
          <div>
            <p className="font-medium text-purple-300 mb-1">🔗 프리뷰 URL</p>
            <p className="text-xs">각 프리뷰는 고유한 URL을 가지며 ({`{userId}`}.nanum.online/{`{project-name}`}), 만족하면 실제 배포로 진행할 수 있습니다.</p>
          </div>
          <div>
            <p className="font-medium text-purple-300 mb-1">⏰ 만료 시간</p>
            <p className="text-xs">프리뷰는 7일 후 자동으로 만료됩니다. 오래된 프리뷰는 자동으로 삭제됩니다.</p>
          </div>
          <div>
            <p className="font-medium text-purple-300 mb-1">🚀 실제 배포</p>
            <p className="text-xs">프리뷰에서 확인 후 만족하면 "Deploy to Production" 버튼을 클릭하여 실제 배포를 진행하세요.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

