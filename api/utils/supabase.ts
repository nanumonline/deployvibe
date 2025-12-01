import { createClient } from "@supabase/supabase-js";

/**
 * 서버 사이드 Supabase 클라이언트
 * Next.js API Routes에서 사용
 */
export function createSupabaseServerClient() {
  // VITE_ 접두사가 있어도 fallback으로 읽기 (루트 .env.local과 통일)
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase environment variables. Please set SUPABASE_URL and SUPABASE_ANON_KEY (or VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) in .env.local."
    );
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false, // 서버에서는 세션을 저장하지 않음
    },
  });
}

/**
 * 요청에서 Supabase 세션을 가져옵니다.
 * Authorization 헤더나 Cookie에서 토큰을 추출하여 세션을 생성합니다.
 */
export async function getSupabaseSession(authHeader?: string | null) {
  const supabase = createSupabaseServerClient();

  if (!authHeader) {
    return { session: null, user: null };
  }

  // Bearer 토큰 형식: "Bearer <token>"
  const token = authHeader.replace("Bearer ", "");

  if (!token) {
    return { session: null, user: null };
  }

  // 토큰으로 세션 확인
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return { session: null, user: null };
  }

  // 세션 객체 구성 (provider_token은 별도로 전달 필요)
  return {
    session: {
      user,
      access_token: token,
      // provider_token은 요청 본문에서 별도로 받아야 함
    },
    user,
  };
}

