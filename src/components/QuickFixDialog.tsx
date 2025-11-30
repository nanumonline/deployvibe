"use client";

import { useState, useEffect } from "react";
import { Zap, Loader2, CheckCircle2, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  detectMissingEnvironmentVariable,
  fixEnvironmentVariableError,
  getSupabaseUrl,
  type QuickFixResult,
} from "@/utils/github/quick-fix";
import { useNotifications } from "@/contexts/NotificationContext";

interface QuickFixDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  errorMessage: string;
  owner: string;
  repo: string;
  onFixComplete?: () => void;
}

export function QuickFixDialog({
  open,
  onOpenChange,
  errorMessage,
  owner,
  repo,
  onFixComplete,
}: QuickFixDialogProps) {
  const [variableName, setVariableName] = useState<string | null>(null);
  const [variableValue, setVariableValue] = useState("");
  const [fixing, setFixing] = useState(false);
  const [result, setResult] = useState<QuickFixResult | null>(null);
  const { notify } = useNotifications();

  // 다이얼로그가 열릴 때 에러 메시지에서 환경 변수 추출
  useEffect(() => {
    if (open && errorMessage) {
      const detected = detectMissingEnvironmentVariable(errorMessage);
      if (detected) {
        setVariableName(detected);
        
        // NEXT_PUBLIC_SUPABASE_URL인 경우 자동으로 값 가져오기
        if (detected === "NEXT_PUBLIC_SUPABASE_URL") {
          getSupabaseUrl().then((url) => {
            if (url) {
              setVariableValue(url);
            }
          });
        }
      }
    } else if (!open) {
      // 다이얼로그가 닫힐 때 상태 초기화
      setVariableName(null);
      setVariableValue("");
      setResult(null);
    }
  }, [open, errorMessage]);

  const handleFix = async () => {
    if (!variableName || !variableValue.trim()) {
      notify("error", "Invalid Input", "Please provide a value for the environment variable.");
      return;
    }

    setFixing(true);
    setResult(null);

    try {
      const fixResult = await fixEnvironmentVariableError(
        owner,
        repo,
        errorMessage,
        variableValue.trim()
      );

      setResult(fixResult);

      if (fixResult.success) {
        notify("success", "Quick Fix Applied", fixResult.message);
        setTimeout(() => {
          onOpenChange(false);
          if (onFixComplete) {
            onFixComplete();
          }
        }, 2000);
      } else {
        notify("error", "Quick Fix Failed", fixResult.error || fixResult.message);
      }
    } catch (error: any) {
      console.error("Quick fix error:", error);
      setResult({
        success: false,
        message: "An unexpected error occurred",
        error: error.message || "Unknown error",
      });
      notify("error", "Error", error.message || "Failed to apply quick fix");
    } finally {
      setFixing(false);
    }
  };

  const isSupabaseUrl = variableName === "NEXT_PUBLIC_SUPABASE_URL";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            Quick Fix
          </DialogTitle>
          <DialogDescription>
            Automatically fix the detected error
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Detected Error */}
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-red-300/70 mb-1">Detected Error</p>
                <p className="text-sm text-red-200 font-mono break-words">
                  {errorMessage}
                </p>
              </div>
            </div>
          </div>

          {/* Variable Input */}
          {variableName ? (
            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium mb-2 block text-zinc-300">
                  Missing Environment Variable
                </Label>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/50 font-mono">
                    {variableName}
                  </Badge>
                  <span className="text-xs text-zinc-500">
                    Will be added to GitHub Secrets
                  </span>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block text-zinc-300">
                  Value
                  {isSupabaseUrl && (
                    <span className="text-xs text-zinc-500 ml-2">
                      (Auto-filled from current session)
                    </span>
                  )}
                </Label>
                <Input
                  value={variableValue}
                  onChange={(e) => setVariableValue(e.target.value)}
                  placeholder={
                    isSupabaseUrl
                      ? "https://your-project.supabase.co"
                      : `Enter value for ${variableName}`
                  }
                  className="bg-zinc-950 border-zinc-800 text-zinc-300 font-mono text-sm"
                  disabled={fixing}
                />
                {isSupabaseUrl && (
                  <p className="text-xs text-zinc-500 mt-1">
                    💡 This is automatically filled from your current Supabase session.
                    If you need a different URL, you can find it in your Supabase project
                    settings.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-sm text-yellow-300">
                Could not automatically detect the missing environment variable.
                Please check the error message and add the required secret manually
                in GitHub Repository Settings.
              </p>
            </div>
          )}

          {/* Result */}
          {result && (
            <div
              className={`p-4 rounded-lg border ${
                result.success
                  ? "bg-green-500/10 border-green-500/30"
                  : "bg-red-500/10 border-red-500/30"
              }`}
            >
              <div className="flex items-start gap-2">
                {result.success ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p
                    className={`text-sm ${
                      result.success ? "text-green-300" : "text-red-300"
                    }`}
                  >
                    {result.message}
                  </p>
                  {result.error && (
                    <p className="text-xs text-red-300/70 mt-1">{result.error}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-zinc-800">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={fixing}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            Cancel
          </Button>
          {variableName && (
            <Button
              onClick={handleFix}
              disabled={fixing || !variableValue.trim() || result?.success}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              {fixing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Applying Fix...
                </>
              ) : result?.success ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Fixed!
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Apply Fix
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

