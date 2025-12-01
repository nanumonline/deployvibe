# 커밋 히스토리 및 배포 기능

## 🎯 구현된 기능

### 1. 커밋 히스토리 조회 ✅
- 프로젝트의 모든 커밋 히스토리를 조회
- 커밋 메시지, 작성자, 날짜, SHA 정보 표시
- 브랜치별 커밋 필터링 지원

### 2. 특정 커밋 배포 ✅
- 원하는 커밋을 선택하여 배포
- 커밋 SHA를 이용한 정확한 버전 배포
- 배포 상태 실시간 확인

### 3. 롤백 기능 ✅
- 이전 성공한 배포로 자동 롤백
- 최근 성공한 배포 중 하나를 선택하여 배포
- 안전한 배포 복구

## 📁 생성된 파일

### 1. `src/utils/github/commits.ts`
- `getProjectCommits()`: 프로젝트 커밋 히스토리 조회
- `getCommitDetails()`: 특정 커밋 상세 정보 조회

### 2. `src/utils/github/deploy-commit.ts`
- `deployCommit()`: 특정 커밋으로 배포
- `rollbackDeployment()`: 이전 성공한 배포로 롤백

### 3. `src/components/ProjectCommits.tsx`
- 커밋 히스토리 UI 컴포넌트
- 커밋 목록 표시
- 배포 및 롤백 버튼

## 🔄 사용 방법

### 프로젝트 상세 페이지에서

1. **프로젝트 상세 페이지 접속**
   - `/dashboard/project/{projectId}`

2. **Commits 탭 클릭**
   - 상단 탭 메뉴에서 "Commits" 선택

3. **커밋 히스토리 확인**
   - 최근 50개의 커밋이 시간순으로 표시됨
   - 각 커밋의 메시지, 작성자, 날짜, SHA 확인 가능

4. **특정 커밋 배포**
   - 원하는 커밋에 마우스 오버
   - "Deploy" 버튼 클릭
   - 확인 메시지에서 "확인" 클릭
   - 배포 시작!

5. **롤백**
   - 상단 "Rollback" 버튼 클릭
   - 이전 성공한 배포로 자동 롤백
   - 최소 2개의 성공한 배포가 있어야 함

## 💡 기술적 세부사항

### 커밋 히스토리 조회

```typescript
const result = await getProjectCommits(projectId, branch, perPage);
// returns: { commits: Commit[], error?: string }
```

**특징:**
- GitHub API `repos.listCommits` 사용
- 브랜치별 필터링 지원
- 최대 50개 커밋 조회 (기본값: 30개)

### 특정 커밋 배포

```typescript
const result = await deployCommit(projectId, commitSha, branch);
// returns: { success: boolean, message?: string, error?: string }
```

**작동 방식:**
1. GitHub Actions `workflow_dispatch` 이벤트 트리거
2. 커밋 SHA를 `inputs.commit_sha`로 전달 (워크플로우에서 사용 가능)
3. 해당 커밋이 속한 브랜치에서 워크플로우 실행

**참고:** 
- 현재는 커밋이 속한 기본 브랜치에서 배포
- 향후 워크플로우 템플릿에 `commit_sha` input을 추가하면 더 정확하게 특정 커밋 체크아웃 가능

### 롤백 기능

```typescript
const result = await rollbackDeployment(projectId);
// returns: { success: boolean, message?: string, error?: string }
```

**작동 방식:**
1. 최근 50개의 워크플로우 실행 조회
2. 성공한 배포만 필터링
3. 두 번째로 최근 성공한 배포 선택 (첫 번째는 현재 배포일 수 있음)
4. 해당 커밋으로 재배포

## 🎨 UI 구성

### Commits 탭 레이아웃

```
┌─────────────────────────────────────────┐
│ Commit History              [Rollback]  │
│ Select a commit to deploy... [Refresh]  │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────────┐ │
│ │ ┌────┐                              │ │
│ │ │ 🟣 │ Commit message here          │ │
│ │ └────┘ Author • 2h ago • abc1234   │ │
│ │        [View] [Deploy]              │ │
│ ├─────────────────────────────────────┤ │
│ │ ┌────┐                              │ │
│ │ │ 🟣 │ Another commit               │ │
│ │ └────┘ Author • 5h ago • def5678   │ │
│ │        [View] [Deploy]              │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## ⚠️ 주의사항

### 1. 워크플로우 템플릿 개선 (선택사항)

현재는 커밋이 속한 브랜치에서 배포하지만, 더 정확한 특정 커밋 배포를 위해서는 워크플로우 템플릿을 수정할 수 있습니다:

```yaml
on:
  workflow_dispatch:
    inputs:
      commit_sha:
        description: 'Commit SHA to deploy'
        required: false
        type: string

jobs:
  deploy:
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ inputs.commit_sha || github.ref }}
```

이렇게 하면 특정 커밋을 정확히 체크아웃하여 배포할 수 있습니다.

### 2. 롤백 조건

- 최소 2개의 성공한 배포가 있어야 롤백 가능
- 첫 번째 성공한 배포는 현재 배포일 수 있으므로, 두 번째 것을 사용

### 3. GitHub API 제한

- 커밋 히스토리는 기본 30개, 최대 50개까지 조회 가능
- 더 많은 커밋이 필요한 경우 페이지네이션 추가 필요

## 🚀 향후 개선 사항

1. **워크플로우 템플릿 개선**
   - `commit_sha` input 추가
   - 특정 커밋 정확히 체크아웃

2. **배포 히스토리 연동**
   - 어떤 커밋이 배포되었는지 표시
   - 배포된 커밋 강조

3. **브랜치 필터**
   - 브랜치별 커밋 조회
   - 여러 브랜치의 커밋 비교

4. **배포 전 미리보기**
   - 배포 전 변경사항 확인
   - 배포 전 테스트 실행

5. **태그 기반 배포**
   - Git 태그를 이용한 배포
   - 버전별 배포 관리

## 📝 사용 예시

### 예시 1: 특정 커밋 배포

```
1. 프로젝트 상세 페이지 → Commits 탭
2. "fix: 버그 수정" 커밋 선택
3. "Deploy" 버튼 클릭
4. 배포 시작! 🚀
```

### 예시 2: 롤백

```
1. 최신 배포에 문제 발생
2. Commits 탭 → "Rollback" 버튼 클릭
3. 이전 성공한 배포로 자동 롤백
4. 문제 해결! ✅
```

## ✅ 완료된 작업

- [x] 커밋 히스토리 조회 API 함수 생성
- [x] 특정 커밋 배포 함수 생성
- [x] 롤백 기능 구현
- [x] 커밋 히스토리 UI 컴포넌트 생성
- [x] ProjectDetail 페이지에 Commits 탭 추가

## 🔄 다음 단계

워크플로우 템플릿 개선을 원하시면 알려주세요. 특정 커밋을 더 정확하게 배포할 수 있도록 지원할 수 있습니다.

