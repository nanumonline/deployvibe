/**
 * 프리뷰 배포 관리 유틸리티
 */

import { supabase } from "@/utils/supabase/client";
import { generatePreviewUrl } from "./url";

export interface PreviewDeployment {
  id: string;
  project_id: string;
  user_id: string;
  commit_sha?: string;
  branch: string;
  preview_url: string;
  deployment_url?: string;
  status: "pending" | "building" | "deploying" | "ready" | "failed" | "expired";
  expires_at?: string;
  build_logs?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePreviewParams {
  projectId: string;
  projectName: string;
  commitSha?: string;
  branch?: string;
  expiresInDays?: number;
}

export interface CreatePreviewResult {
  success: boolean;
  preview?: PreviewDeployment;
  error?: string;
}

/**
 * 프리뷰 배포 생성
 */
export async function createPreview(params: CreatePreviewParams): Promise<CreatePreviewResult> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      return { success: false, error: "Authentication required" };
    }

    const { data: project } = await supabase
      .from("projects")
      .select("id, user_id")
      .eq("id", params.projectId)
      .single();

    if (!project || project.user_id !== session.user.id) {
      return { success: false, error: "Project not found or access denied" };
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (params.expiresInDays || 7));

    const previewUrl = generatePreviewUrl(session.user.id, params.projectName);

    const { data: preview, error } = await supabase
      .from("preview_deployments")
      .insert({
        project_id: params.projectId,
        user_id: session.user.id,
        commit_sha: params.commitSha || null,
        branch: params.branch || "main",
        preview_url: previewUrl,
        status: "pending",
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    // 프로젝트의 preview_url 업데이트
    await supabase
      .from("projects")
      .update({ preview_url: previewUrl })
      .eq("id", params.projectId);

    return { success: true, preview: preview as PreviewDeployment };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * 프로젝트의 프리뷰 목록 조회
 */
export async function getPreviews(projectId: string): Promise<PreviewDeployment[]> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return [];

    const { data } = await supabase
      .from("preview_deployments")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    return (data || []) as PreviewDeployment[];
  } catch {
    return [];
  }
}

/**
 * 프리뷰 삭제
 */
export async function deletePreview(previewId: string): Promise<boolean> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    const { error } = await supabase
      .from("preview_deployments")
      .delete()
      .eq("id", previewId)
      .eq("user_id", session.user.id);

    return !error;
  } catch {
    return false;
  }
}

