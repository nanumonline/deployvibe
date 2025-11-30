-- 프리뷰 배포 시스템을 위한 테이블 확장
-- 배포 전 미리보기 기능을 지원합니다.

-- preview_deployments 테이블 생성
CREATE TABLE IF NOT EXISTS public.preview_deployments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  commit_sha TEXT, -- 프리뷰 대상 커밋 SHA
  branch TEXT DEFAULT 'main', -- 프리뷰 대상 브랜치
  preview_url TEXT NOT NULL, -- 프리뷰 URL (예: {userId}.nanum.online/{project-name} 또는 Vercel Preview URL)
  deployment_url TEXT, -- 실제 배포 URL (Vercel/Netlify Preview URL)
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'building', 'deploying', 'ready', 'failed', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE, -- 프리뷰 만료 시간 (기본 7일)
  build_logs TEXT, -- 빌드 로그 (선택적)
  error_message TEXT, -- 에러 메시지
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_preview_deployments_project_id ON public.preview_deployments(project_id);
CREATE INDEX IF NOT EXISTS idx_preview_deployments_user_id ON public.preview_deployments(user_id);
CREATE INDEX IF NOT EXISTS idx_preview_deployments_status ON public.preview_deployments(status);
CREATE INDEX IF NOT EXISTS idx_preview_deployments_preview_url ON public.preview_deployments(preview_url);
CREATE INDEX IF NOT EXISTS idx_preview_deployments_expires_at ON public.preview_deployments(expires_at);

-- RLS (Row Level Security) 활성화
ALTER TABLE public.preview_deployments ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 사용자는 자신의 프리뷰만 조회 가능
CREATE POLICY "Users can view own preview deployments"
  ON public.preview_deployments
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프로젝트에 대한 프리뷰만 생성 가능
CREATE POLICY "Users can create own preview deployments"
  ON public.preview_deployments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프리뷰만 수정 가능
CREATE POLICY "Users can update own preview deployments"
  ON public.preview_deployments
  FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프리뷰만 삭제 가능
CREATE POLICY "Users can delete own preview deployments"
  ON public.preview_deployments
  FOR DELETE
  USING (auth.uid() = user_id);

-- updated_at 트리거 생성
CREATE TRIGGER update_preview_deployments_updated_at
  BEFORE UPDATE ON public.preview_deployments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 코멘트 추가 (문서화)
COMMENT ON TABLE public.preview_deployments IS 'DeployVibe 프리뷰 배포 정보를 저장하는 테이블';
COMMENT ON COLUMN public.preview_deployments.project_id IS '프리뷰 대상 프로젝트 (projects 참조)';
COMMENT ON COLUMN public.preview_deployments.user_id IS '프리뷰 소유자 (auth.users 참조)';
COMMENT ON COLUMN public.preview_deployments.commit_sha IS '프리뷰 대상 커밋 SHA (선택적)';
COMMENT ON COLUMN public.preview_deployments.preview_url IS '프리뷰 URL (예: {userId}.nanum.online/{project-name} 또는 Vercel Preview URL)';
COMMENT ON COLUMN public.preview_deployments.deployment_url IS '실제 배포 URL (Vercel/Netlify Preview URL)';
COMMENT ON COLUMN public.preview_deployments.status IS '프리뷰 상태 (pending, building, deploying, ready, failed, expired)';
COMMENT ON COLUMN public.preview_deployments.expires_at IS '프리뷰 만료 시간 (기본 7일 후)';

-- projects 테이블에 preview_url 컬럼 추가 (선택적, 활성 프리뷰 URL 저장)
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS preview_url TEXT;

-- 코멘트 추가
COMMENT ON COLUMN public.projects.preview_url IS '현재 활성 프리뷰 URL (가장 최근 프리뷰)';
