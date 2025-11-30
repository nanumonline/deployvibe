"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  GitCommit, 
  Clock, 
  User, 
  ExternalLink, 
  Play, 
  RotateCcw, 
  Loader2,
  RefreshCw 
} from "lucide-react";
import { getProjectCommits, type Commit } from "@/utils/github/commits";
import { deployCommit } from "@/utils/github/deploy-commit";
import { rollbackDeployment } from "@/utils/github/deploy-commit";
import { useNotifications } from "@/contexts/NotificationContext";
import { formatDistanceToNow } from "date-fns";

interface ProjectCommitsProps {
  projectId: string;
}

export function ProjectCommits({ projectId }: ProjectCommitsProps) {
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState<string | null>(null); // 배포 중인 커밋 SHA
  const [rollingBack, setRollingBack] = useState(false);
  const { notify } = useNotifications();

  useEffect(() => {
    fetchCommits();
  }, [projectId]);

  const fetchCommits = async () => {
    try {
      setLoading(true);
      const result = await getProjectCommits(projectId, undefined, 50);

      if (result.error) {
        notify('error', 'Error', result.error);
        return;
      }

      setCommits(result.commits);
    } catch (error: any) {
      console.error("Error fetching commits:", error);
      notify('error', 'Error', error.message || 'Failed to fetch commits');
    } finally {
      setLoading(false);
    }
  };

  const handleDeployCommit = async (commit: Commit) => {
    if (!confirm(`배포하시겠습니까?\n\n커밋: ${commit.message}\nSHA: ${commit.sha.substring(0, 7)}`)) {
      return;
    }

    try {
      setDeploying(commit.sha);
      const result = await deployCommit(projectId, commit.sha, commit.branch);

      if (result.success) {
        notify('success', 'Deployment Started', `Deploying commit ${commit.sha.substring(0, 7)}...`);
        // 배포 상태를 보기 위해 잠시 후 새로고침
        setTimeout(() => {
          fetchCommits();
        }, 2000);
      } else {
        notify('error', 'Deployment Failed', result.error || 'Failed to start deployment');
      }
    } catch (error: any) {
      console.error("Error deploying commit:", error);
      notify('error', 'Error', error.message || 'Failed to deploy commit');
    } finally {
      setDeploying(null);
    }
  };

  const handleRollback = async () => {
    if (!confirm('이전 성공한 배포로 롤백하시겠습니까?')) {
      return;
    }

    try {
      setRollingBack(true);
      const result = await rollbackDeployment(projectId);

      if (result.success) {
        notify('success', 'Rollback Started', 'Rolling back to previous successful deployment...');
        setTimeout(() => {
          fetchCommits();
        }, 2000);
      } else {
        notify('error', 'Rollback Failed', result.error || 'Failed to rollback');
      }
    } catch (error: any) {
      console.error("Error rolling back:", error);
      notify('error', 'Error', error.message || 'Failed to rollback');
    } finally {
      setRollingBack(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-500" />
          <p className="text-zinc-400 mt-4">Loading commit history...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 및 액션 */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Commit History</h3>
          <p className="text-sm text-zinc-400">
            Select a commit to deploy or rollback to a previous version
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRollback}
            disabled={rollingBack || commits.length < 2}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            {rollingBack ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4 mr-2" />
            )}
            Rollback
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCommits}
            disabled={loading}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* 커밋 목록 */}
      {commits.length === 0 ? (
        <Card className="bg-zinc-900 border-zinc-800 p-12 text-center">
          <p className="text-zinc-400">No commits found</p>
        </Card>
      ) : (
        <Card className="bg-zinc-900 border-zinc-800">
          <ScrollArea className="h-[600px]">
            <div className="divide-y divide-zinc-800">
              {commits.map((commit, index) => (
                <div
                  key={commit.sha}
                  className="p-4 hover:bg-zinc-800/50 transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    {/* 커밋 인디케이터 */}
                    <div className="flex flex-col items-center gap-2 pt-1">
                      <div className="w-10 h-10 rounded-full bg-purple-500/20 border-2 border-purple-500/50 flex items-center justify-center">
                        <GitCommit className="w-5 h-5 text-purple-400" />
                      </div>
                      {index < commits.length - 1 && (
                        <div className="w-0.5 h-full bg-zinc-700" />
                      )}
                    </div>

                    {/* 커밋 정보 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate mb-1">
                            {commit.message}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-zinc-400">
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span>{commit.author}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatDate(commit.date)}</span>
                            </div>
                            <Badge
                              variant="outline"
                              className="font-mono text-xs border-zinc-700 text-zinc-400"
                            >
                              {commit.sha.substring(0, 7)}
                            </Badge>
                            {commit.branch && (
                              <Badge
                                variant="outline"
                                className="text-xs border-zinc-700 text-zinc-400"
                              >
                                {commit.branch}
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* 액션 버튼 */}
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(commit.url, '_blank')}
                            className="border-zinc-700 hover:bg-zinc-800"
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleDeployCommit(commit)}
                            disabled={deploying === commit.sha}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            {deploying === commit.sha ? (
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            ) : (
                              <Play className="w-3 h-3 mr-1" />
                            )}
                            Deploy
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      )}

      {/* 워크플로우 가이드 */}
      <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/10 border-blue-500/20">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-blue-400">📋 커밋 배포 워크플로우</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-zinc-400">
          <div>
            <p className="font-medium text-blue-300 mb-1">1️⃣ 특정 커밋 배포 방법</p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>배포할 커밋에 마우스를 올리면 "Deploy" 버튼이 표시됩니다</li>
              <li>"Deploy" 버튼을 클릭하고 확인 메시지에서 "확인"을 클릭하세요</li>
              <li>Overview & Deployments 탭으로 이동하여 배포 상태를 확인하세요</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-blue-300 mb-1">2️⃣ 롤백 방법</p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>상단의 "Rollback" 버튼을 클릭하세요</li>
              <li>이전 성공한 배포로 자동 롤백됩니다</li>
              <li>최소 2개의 성공한 배포가 있어야 롤백이 가능합니다</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-blue-300 mb-1">💡 사용 시나리오</p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>특정 버전이 더 안정적일 때</li>
              <li>최신 배포에 문제가 있을 때 이전 버전으로 복구</li>
              <li>특정 기능을 테스트하기 위해 특정 커밋 배포</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

