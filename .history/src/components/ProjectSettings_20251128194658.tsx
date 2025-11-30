"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Save, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/utils/supabase/client";
import { useNotifications } from "@/contexts/NotificationContext";

interface ProjectSettingsProps {
  project: any;
  onUpdate?: (updatedProject: any) => void;
}

export function ProjectSettings({ project, onUpdate }: ProjectSettingsProps) {
  const [name, setName] = useState(project.name);
  const [isLoading, setIsLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { notify } = useNotifications();

  // 프로젝트 이름 수정
  const handleUpdate = async () => {
    if (!project?.id) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("projects")
        .update({ name })
        .eq("id", project.id)
        .select()
        .single();

      if (error) throw error;

      notify('success', 'Project Updated', 'Project name has been updated successfully.');
      
      // 부모 컴포넌트에 업데이트된 프로젝트 전달
      if (onUpdate && data) {
        onUpdate(data);
      }
    } catch (error: any) {
      console.error("Error updating project:", error);
      notify('error', 'Update Failed', error.message || 'Failed to update project.');
    } finally {
      setIsLoading(false);
    }
  };

  // 프로젝트 삭제
  const handleDelete = async () => {
    if (!project?.id) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id);

      if (error) throw error;

      notify('success', 'Project Deleted', 'The project has been successfully deleted.');
      navigate("/dashboard", { replace: true });
    } catch (error: any) {
      console.error("Error deleting project:", error);
      notify('error', 'Delete Failed', error.message || 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* 일반 설정 */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">General Settings</CardTitle>
          <CardDescription className="text-zinc-400">
            Update your project name and details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Label className="text-sm font-medium mb-2 block text-zinc-400">Project Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-zinc-950 border-zinc-800 text-zinc-300 focus-visible:ring-purple-500/50 focus-visible:border-purple-500"
            placeholder="Enter project name"
          />
        </CardContent>
        <CardFooter className="border-t border-zinc-800/50 pt-4 flex justify-end">
          <Button
            onClick={handleUpdate}
            disabled={isLoading || name === project.name || !name.trim()}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isLoading ? (
              <>
                <Save className="w-4 h-4 mr-2 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* 위험 구역 (삭제) */}
      <Card className="bg-red-900/10 border-red-900/20">
        <CardHeader>
          <CardTitle className="text-red-500 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Danger Zone
          </CardTitle>
          <CardDescription className="text-red-200/50">
            This action cannot be undone. This will permanently delete your project from our dashboard.
          </CardDescription>
        </CardHeader>
        <CardFooter className="border-t border-red-900/20 pt-4 flex justify-end">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {deleting ? (
                  <>
                    <Trash2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" /> Delete Project
                  </>
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-900 border-zinc-800">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-white">Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  This will permanently delete the project{" "}
                  <strong className="text-white">{project.name}</strong> from DeployVibe.
                  <br />
                  <span className="text-xs text-zinc-500 mt-2 block">
                    (Note: Currently, this does not delete the repo from GitHub or Vercel).
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Yes, Delete Project
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}

