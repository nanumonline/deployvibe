# Supabase Database Setup Guide

## 📋 projects 테이블 생성

DeployVibe를 사용하려면 Supabase에 `projects` 테이블을 생성해야 합니다.

### 방법 1: Supabase Dashboard에서 실행 (권장)

1. **Supabase Dashboard 접속**
   - https://supabase.com/dashboard
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 왼쪽 사이드바에서 **SQL Editor** 클릭
   - 또는 직접: https://supabase.com/dashboard/project/[YOUR_PROJECT]/sql/new

3. **SQL 실행**
   - 아래 SQL을 복사하여 SQL Editor에 붙여넣기
   - **Run** 버튼 클릭

```sql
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
```

4. **확인**
   - "Success. No rows returned" 메시지 확인
   - Table Editor에서 `projects` 테이블이 생성되었는지 확인

### 방법 2: Supabase CLI 사용

```bash
# Supabase CLI 설치 (없는 경우)
npm install -g supabase

# Supabase 로그인
supabase login

# 프로젝트 링크
supabase link --project-ref your-project-ref

# 마이그레이션 실행
supabase db push
```

## ✅ 테이블 생성 확인

1. **Table Editor에서 확인**
   - Supabase Dashboard > Table Editor
   - `projects` 테이블이 보이는지 확인

2. **컬럼 확인**
   - 다음 컬럼들이 있어야 합니다:
     - `id` (UUID, Primary Key)
     - `user_id` (UUID, Foreign Key)
     - `name` (TEXT)
     - `repo_url` (TEXT)
     - `repo_owner` (TEXT)
     - `repo_name` (TEXT)
     - `framework` (TEXT)
     - `deploy_target` (TEXT)
     - `default_branch` (TEXT)
     - `status` (TEXT)
     - `deployment_url` (TEXT)
     - `created_at` (TIMESTAMP)
     - `updated_at` (TIMESTAMP)

## 🔒 RLS (Row Level Security) 정책

테이블에는 다음 RLS 정책이 적용됩니다:
- ✅ 사용자는 자신의 프로젝트만 조회 가능
- ✅ 사용자는 자신의 프로젝트만 생성 가능
- ✅ 사용자는 자신의 프로젝트만 수정 가능
- ✅ 사용자는 자신의 프로젝트만 삭제 가능

## 🐛 문제 해결

### 에러: "Could not find the table 'public.projects'"
**해결**: 위의 SQL을 Supabase SQL Editor에서 실행하세요.

### 에러: "permission denied for table projects"
**해결**: RLS 정책이 올바르게 설정되었는지 확인하세요.

### 에러: "relation auth.users does not exist"
**해결**: Supabase Auth가 활성화되어 있는지 확인하세요. 일반적으로 자동으로 생성됩니다.

## 📝 다음 단계

테이블 생성 후:
1. DeployVibe에서 프로젝트 생성 시도
2. 프로젝트가 `projects` 테이블에 저장되는지 확인
3. Dashboard에서 프로젝트 목록이 표시되는지 확인

