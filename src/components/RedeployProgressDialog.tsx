"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, XCircle, Clock, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { AIErrorAnalyzer } from "@/components/AIErrorAnalyzer";

interface RedeployStep {
  id: string;
  label: string;
  status: "pending" | "in_progress" | "completed" | "failed";
}

interface RedeployProgressDialogProps {
  open: boolean;
  steps: RedeployStep[];
  currentStep: number;
  error?: string;
  onClose?: () => void;
  projectId?: string;
  context?: {
    framework?: string;
    deployTarget?: string;
    repositoryUrl?: string;
  };
}

export function RedeployProgressDialog({
  open,
  steps,
  currentStep,
  error,
  onClose,
  projectId,
  context,
}: RedeployProgressDialogProps) {
  const navigate = useNavigate();
  const progressPercentage = steps.length > 0 
    ? ((currentStep + 1) / steps.length) * 100 
    : 0;

  // GitHub 토큰 관련 에러인지 확인
  const isGitHubTokenError = error?.toLowerCase().includes("github token") || 
                             error?.toLowerCase().includes("github login") ||
                             error?.toLowerCase().includes("unauthorized");

  const handleLoginRedirect = () => {
    // 현재 경로를 next 파라미터로 전달하여 로그인 후 돌아올 수 있도록
    const currentPath = window.location.pathname;
    navigate(`/login?next=${encodeURIComponent(currentPath)}`);
  };

  const getStepIcon = (step: RedeployStep) => {
    if (step.status === "completed") {
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    }
    if (step.status === "failed") {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    if (step.status === "in_progress") {
      return <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />;
    }
    return <Clock className="w-5 h-5 text-zinc-500" />;
  };

  // 진행 중인지 확인 (현재 단계가 완료되지 않았고 에러가 없는 경우)
  const isInProgress = currentStep < steps.length && 
                       steps[currentStep]?.status === "in_progress" && 
                       !error;

  return (
    <Dialog 
      open={open} 
      onOpenChange={(newOpen) => {
        // 진행 중이 아니거나 에러가 있거나 완료된 경우에만 닫기 허용
        if (!newOpen && (error || currentStep >= steps.length || !isInProgress)) {
          onClose?.();
        }
      }}
    >
      <DialogContent 
        className="sm:max-w-[500px]"
        onInteractOutside={(e) => {
          // 진행 중에는 외부 클릭으로 닫을 수 없음
          if (isInProgress) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          // 진행 중에는 ESC 키로 닫을 수 없음
          if (isInProgress) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-xl">Redeploying Project</DialogTitle>
          <DialogDescription>
            Please wait while we trigger the deployment...
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Progress</span>
              <span className="text-purple-400 font-medium">
                {Math.round(progressPercentage)}%
              </span>
            </div>
            <Progress 
              value={progressPercentage} 
              className="h-2 bg-zinc-800"
            />
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg transition-all",
                  step.status === "in_progress" && "bg-purple-500/10 border border-purple-500/30",
                  step.status === "completed" && "bg-green-500/10 border border-green-500/30",
                  step.status === "failed" && "bg-red-500/10 border border-red-500/30",
                  step.status === "pending" && "bg-zinc-800/50 border border-zinc-700/30"
                )}
              >
                {getStepIcon(step)}
                <span
                  className={cn(
                    "flex-1 text-sm",
                    step.status === "in_progress" && "text-purple-300 font-medium",
                    step.status === "completed" && "text-green-300",
                    step.status === "failed" && "text-red-300",
                    step.status === "pending" && "text-zinc-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg space-y-3">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-red-300 font-medium mb-1">Deployment Failed</h4>
                  <p className="text-red-300/80 text-sm whitespace-pre-wrap">{error}</p>
                </div>
              </div>
              
              {/* GitHub 로그인이 필요한 경우 로그인 버튼 표시 */}
              {isGitHubTokenError && (
                <div className="pt-2 border-t border-red-500/20 space-y-2">
                  <Button
                    onClick={handleLoginRedirect}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                    size="sm"
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Go to Login Page
                  </Button>
                  <p className="text-xs text-red-300/70 text-center">
                    After logging in with GitHub, you can try redeploying again.
                  </p>
                </div>
              )}

              {/* AI 에러 분석 버튼 (GitHub 토큰 에러가 아닌 경우) */}
              {error && !isGitHubTokenError && (
                <div className="pt-2 border-t border-red-500/20">
                  <AIErrorAnalyzer
                    errorMessage={error}
                    projectId={projectId}
                    context={context}
                  />
                </div>
              )}
            </div>
          )}

          {/* Info Message */}
          {!error && currentStep < steps.length && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm text-blue-300">
                ⚠️ Please don't close this window or navigate away while deployment is in progress.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

