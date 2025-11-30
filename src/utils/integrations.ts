import { supabase } from "@/utils/supabase/client";
import { encryptToken, decryptToken, maskToken } from "@/lib/integration-crypto";

/**
 * Integration 타입 정의
 */
export interface Integration {
  id: string;
  user_id: string;
  provider: "vercel" | "netlify" | "cloudflare" | "github_secondary";
  alias: string;
  encrypted_token: string;
  created_at: string;
  updated_at: string;
}

/**
 * Integration 생성 파라미터
 */
export interface CreateIntegrationParams {
  provider: Integration["provider"];
  alias: string;
  token: string; // 평문 토큰
}

/**
 * Integration 업데이트 파라미터
 */
export interface UpdateIntegrationParams {
  alias?: string;
  token?: string; // 평문 토큰 (업데이트 시에만)
}

/**
 * 사용자의 모든 integrations를 가져옵니다.
 * 
 * @returns integrations 목록
 */
export async function getIntegrations(): Promise<{
  integrations: Integration[];
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        integrations: [],
        error: "Unauthorized - Please log in first",
      };
    }

    const { data, error } = await supabase
      .from("integrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return {
      integrations: data || [],
    };
  } catch (error: any) {
    console.error("Error fetching integrations:", error);
    return {
      integrations: [],
      error: error.message || "Failed to fetch integrations",
    };
  }
}

/**
 * 특정 provider의 integrations를 가져옵니다.
 * 
 * @param provider - 서비스 제공자
 * @returns integrations 목록
 */
export async function getIntegrationsByProvider(
  provider: Integration["provider"]
): Promise<{
  integrations: Integration[];
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        integrations: [],
        error: "Unauthorized - Please log in first",
      };
    }

    const { data, error } = await supabase
      .from("integrations")
      .select("*")
      .eq("provider", provider)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return {
      integrations: data || [],
    };
  } catch (error: any) {
    console.error("Error fetching integrations by provider:", error);
    return {
      integrations: [],
      error: error.message || "Failed to fetch integrations",
    };
  }
}

/**
 * Integration을 생성합니다.
 * 
 * @param params - Integration 생성 파라미터
 * @returns 생성된 Integration
 */
export async function createIntegration(
  params: CreateIntegrationParams
): Promise<{
  integration: Integration | null;
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return {
        integration: null,
        error: "Unauthorized - Please log in first",
      };
    }

    // 토큰 암호화
    const encryptedToken = await encryptToken(params.token, session.user.id);

    // Integration 생성 (user_id 포함 필수 - RLS 정책을 위해)
    const { data, error } = await supabase
      .from("integrations")
      .insert({
        user_id: session.user.id, // RLS 정책 통과를 위해 필수
        provider: params.provider,
        alias: params.alias,
        encrypted_token: encryptedToken,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      integration: data,
    };
  } catch (error: any) {
    console.error("Error creating integration:", error);
    return {
      integration: null,
      error: error.message || "Failed to create integration",
    };
  }
}

/**
 * Integration을 업데이트합니다.
 * 
 * @param id - Integration ID
 * @param params - 업데이트 파라미터
 * @returns 업데이트된 Integration
 */
export async function updateIntegration(
  id: string,
  params: UpdateIntegrationParams
): Promise<{
  integration: Integration | null;
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return {
        integration: null,
        error: "Unauthorized - Please log in first",
      };
    }

    const updateData: any = {};

    if (params.alias !== undefined) {
      updateData.alias = params.alias;
    }

    if (params.token !== undefined) {
      // 토큰이 제공된 경우 암호화
      updateData.encrypted_token = await encryptToken(params.token, session.user.id);
    }

    const { data, error } = await supabase
      .from("integrations")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return {
      integration: data,
    };
  } catch (error: any) {
    console.error("Error updating integration:", error);
    return {
      integration: null,
      error: error.message || "Failed to update integration",
    };
  }
}

/**
 * Integration을 삭제합니다.
 * 
 * @param id - Integration ID
 * @returns 성공 여부
 */
export async function deleteIntegration(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        success: false,
        error: "Unauthorized - Please log in first",
      };
    }

    const { error } = await supabase.from("integrations").delete().eq("id", id);

    if (error) throw error;

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("Error deleting integration:", error);
    return {
      success: false,
      error: error.message || "Failed to delete integration",
    };
  }
}

/**
 * Integration의 토큰을 복호화하여 가져옵니다.
 * 
 * @param integrationId - Integration ID
 * @returns 복호화된 토큰
 */
export async function getDecryptedToken(
  integrationId: string
): Promise<{
  token: string | null;
  error?: string;
}> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return {
        token: null,
        error: "Unauthorized - Please log in first",
      };
    }

    // Integration 가져오기
    const { data: integration, error } = await supabase
      .from("integrations")
      .select("*")
      .eq("id", integrationId)
      .single();

    if (error) throw error;

    if (!integration) {
      return {
        token: null,
        error: "Integration not found",
      };
    }

    // 토큰 복호화
    const decryptedToken = await decryptToken(
      integration.encrypted_token,
      session.user.id
    );

    return {
      token: decryptedToken,
    };
  } catch (error: any) {
    console.error("Error getting decrypted token:", error);
    return {
      token: null,
      error: error.message || "Failed to decrypt token",
    };
  }
}

/**
 * Integration 정보를 마스킹하여 반환합니다 (UI 표시용)
 * 
 * @param integration - Integration 객체
 * @returns 마스킹된 Integration 정보
 */
export function getMaskedIntegration(integration: Integration) {
  return {
    ...integration,
    tokenPreview: maskToken(integration.encrypted_token),
  };
}

// Export maskToken for convenience
export { maskToken };

