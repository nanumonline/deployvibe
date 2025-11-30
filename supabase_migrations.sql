-- Supabase projects 테이블 생성 마이그레이션
-- 이 파일을 Supabase SQL Editor에서 실행하거나, Supabase CLI를 사용하여 마이그레이션으로 적용하세요.

-- projects 테이블 생성
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  repo_url TEXT NOT NULL,
  repo_owner TEXT NOT NULL,
  repo_name TEXT NOT NULL,
  framework TEXT NOT NULL,
  deploy_target TEXT DEFAULT 'vercel',
  default_branch TEXT DEFAULT 'main',
  status TEXT DEFAULT 'pending',
  deployment_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- RLS (Row Level Security) 활성화
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 사용자는 자신의 프로젝트만 조회 가능
CREATE POLICY "Users can view their own projects"
  ON public.projects
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프로젝트만 생성 가능
CREATE POLICY "Users can create their own projects"
  ON public.projects
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프로젝트만 수정 가능
CREATE POLICY "Users can update their own projects"
  ON public.projects
  FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS 정책: 사용자는 자신의 프로젝트만 삭제 가능
CREATE POLICY "Users can delete their own projects"
  ON public.projects
  FOR DELETE
  USING (auth.uid() = user_id);

-- updated_at 자동 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- updated_at 트리거 생성
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 코멘트 추가 (문서화)
COMMENT ON TABLE public.projects IS 'DeployVibe 프로젝트 정보를 저장하는 테이블';
COMMENT ON COLUMN public.projects.user_id IS '프로젝트 소유자 (auth.users 참조)';
COMMENT ON COLUMN public.projects.repo_url IS 'GitHub 리포지토리 전체 URL';
COMMENT ON COLUMN public.projects.framework IS '감지된 프레임워크 (예: Next.js, Vite, Python)';
COMMENT ON COLUMN public.projects.deploy_target IS '배포 대상 (예: vercel, aws, gcp)';
COMMENT ON COLUMN public.projects.status IS '프로젝트 상태 (pending, deploying, deployed, failed)';
COMMENT ON COLUMN public.projects.deployment_url IS '실제 배포된 URL (배포 완료 후 업데이트)';

