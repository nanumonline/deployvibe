# 커밋 배포 에러 수정 가이드

## 🐛 발생한 에러

```
HttpError: Unexpected inputs provided: ["commit_sha"]
```

**원인**: 워크플로우 파일에 `commit_sha` input이 정의되어 있지 않은데 전달했기 때문

## ✅ 해결 방법

### 즉시 해결 (현재 적용됨)

`inputs`를 조건부로만 전달하도록 수정했습니다:
- 워크플로우 파일에 `commit_sha` input이 정의되어 있으면 전달
- 정의되어 있지 않으면 전달하지 않음 (422 에러 방지)

### 완전한 해결 (특정 커밋 배포)

특정 커밋을 정확히 배포하려면 워크플로우 템플릿을 업데이트해야 합니다.

#### 1. 워크플로우 템플릿 업데이트 (이미 완료)

`src/lib/templates.ts`의 워크플로우 템플릿에 `commit_sha` input이 추가되었습니다:

```yaml
on:
  workflow_dispatch:
    inputs:
      commit_sha:
        description: 'Commit SHA to deploy (optional)'
        required: false
        type: string

jobs:
  deploy:
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ inputs.commit_sha || github.ref }}
```

#### 2. 기존 프로젝트 워크플로우 업데이트

**이미 생성된 프로젝트**는 워크플로우 파일을 수동으로 업데이트해야 합니다:

1. GitHub 리포지토리 접속
2. `.github/workflows/deploy.yml` 파일 열기
3. 다음처럼 수정:

```yaml
on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
  workflow_dispatch:  # 이 부분에 inputs 추가
    inputs:
      commit_sha:
        description: 'Commit SHA to deploy (optional)'
        required: false
        type: string

jobs:
  deploy:
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ inputs.commit_sha || github.ref }}  # 이 줄 추가
```

#### 3. 새 프로젝트

**새로 생성되는 프로젝트**는 자동으로 업데이트된 템플릿을 사용하므로 별도 작업 불필요합니다.

## 🔄 현재 동작 방식

### 워크플로우가 `commit_sha` input을 지원하는 경우
- ✅ 특정 커밋을 정확히 배포
- 커밋 SHA가 `inputs.commit_sha`로 전달됨
- 워크플로우에서 해당 커밋을 체크아웃

### 워크플로우가 `commit_sha` input을 지원하지 않는 경우
- ✅ 422 에러 없이 배포 (에러 방지)
- 커밋이 속한 브랜치의 최신 커밋으로 배포
- 완벽하지 않지만 작동함

## 📝 체크리스트

- [x] `inputs` 전달 시 에러 처리 추가
- [x] 워크플로우 템플릿에 `commit_sha` input 추가
- [x] checkout 단계에서 `commit_sha` 사용
- [ ] 기존 프로젝트 워크플로우 업데이트 (사용자가 수동으로 수행)

## 💡 향후 개선

워크플로우 파일을 자동으로 업데이트하는 기능을 추가할 수 있습니다:
- 기존 프로젝트의 워크플로우 파일 자동 감지
- `commit_sha` input이 없으면 자동으로 추가

