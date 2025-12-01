# 프리뷰 배포 기능 가이드

## 📋 개요

배포 전에 사이트를 미리 확인할 수 있는 프리뷰 배포 기능입니다. 
바이브코딩 후 GitHub에 버전관리하는 사이트의 배포를 한번에 도와주는 서비스의 핵심 기능입니다.

## 🎯 주요 기능

### 1. 배포 전 미리보기
- 배포 전에 서버 구동을 통해 사이트를 미리 확인
- 사용자별 고유 프리뷰 URL: `{userId}.nanum.online/{project-name}`
- 실제 환경과 동일한 조건에서 테스트

### 2. 프리뷰 배포 흐름
```
1. Wizard에서 "배포 전 프리뷰" 선택
   ↓
2. 프로젝트 생성 및 프리뷰 배포 시작
   ↓
3. 프리뷰 URL 생성: {userId}.nanum.online/{project-name}
   ↓
4. GitHub Actions로 프리뷰 배포 진행
   ↓
5. Preview 탭에서 프리뷰 확인
   ↓
6. 프리뷰 URL에서 사이트 확인
   ↓
7. 만족하면 "Deploy to Production" 클릭
   ↓
8. 실제 배포 진행
```

## 🗄️ 데이터베이스 구조

### preview_deployments 테이블
```sql
- id: UUID (Primary Key)
- project_id: UUID (projects 참조)
- user_id: UUID (auth.users 참조)
- commit_sha: TEXT (프리뷰 대상 커밋)
- branch: TEXT (프리뷰 대상 브랜치)
- preview_url: TEXT (프리뷰 URL)
- deployment_url: TEXT (실제 배포 URL - Vercel Preview URL)
- status: TEXT (pending, building, deploying, ready, failed, expired)
- expires_at: TIMESTAMP (만료 시간, 기본 7일)
- build_logs: TEXT (빌드 로그)
- error_message: TEXT (에러 메시지)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

## 🚀 사용 방법

### 방법 1: Wizard에서 프리뷰 옵션 활성화

1. **프로젝트 생성**
   - `/dashboard/new` 접속
   - GitHub 레포지토리 URL 입력
   - 분석 완료 후 "배포 전 프리뷰" 체크박스 활성화 (기본값: 활성화됨)

2. **Preview & Deploy 클릭**
   - 프리뷰 배포가 자동으로 생성됨
   - 프로젝트 상세 페이지로 이동

3. **프리뷰 확인**
   - Preview 탭에서 프리뷰 URL 확인
   - "View Preview" 버튼으로 사이트 확인

### 방법 2: 프로젝트 상세 페이지에서 프리뷰 생성

1. **프로젝트 상세 페이지 접속**
   - Preview 탭 선택

2. **Create Preview 클릭**
   - 새로운 프리뷰 배포 생성
   - 현재 브랜치의 최신 커밋으로 프리뷰 생성

3. **프리뷰 확인 및 배포**
   - 프리뷰 URL에서 사이트 확인
   - 만족하면 "Deploy to Production" 클릭

## 🔧 기술적 세부사항

### 프리뷰 URL 생성
- 형식: `https://{userId}.nanum.online/{project-name}`
- userId: UUID의 앞 8자리 (하이픈 제거)
- project-name: URL-safe 형태로 변환

### 프리뷰 배포 프로세스
1. **DB 레코드 생성**: `preview_deployments` 테이블에 프리뷰 정보 저장
2. **GitHub Actions 트리거**: 프리뷰 배포 워크플로우 실행
3. **Vercel/Netlify Preview**: Provider의 Preview 배포 기능 활용
4. **URL 저장**: 실제 배포 URL을 `deployment_url`에 저장

### 프리뷰 만료
- 기본 만료 시간: 7일
- 만료된 프리뷰는 자동으로 삭제 (향후 구현)
- 활성 프리뷰는 최대 3개까지 유지 권장

## 📝 다음 단계

1. **DB 마이그레이션 실행**
   ```sql
   -- supabase_migrations_preview.sql 파일 실행
   ```

2. **프리뷰 도메인 설정**
   - `nanum.online` 도메인 DNS 설정
   - 사용자별 서브도메인 라우팅 설정

3. **워크플로우 템플릿 업데이트** (선택사항)
   - Preview 배포를 위한 별도 워크플로우 추가
   - Vercel Preview 배포 명령어: `vercel deploy --preview`

## ⚠️ 주의사항

- 프리뷰 도메인(`nanum.online`)은 실제 서비스에서는 DNS 설정이 필요합니다.
- 현재는 프리뷰 URL만 생성하며, 실제 도메인 라우팅은 별도 설정이 필요합니다.
- Vercel/Netlify의 내장 Preview 기능을 활용하여 실제 프리뷰 배포가 진행됩니다.

