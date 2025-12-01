# Vercel Token 에러 해결 가이드

## 🐛 발생한 에러

```
Error: You defined "--token", but it's missing a value
```

**원인**: GitHub Repository Secrets에 `VERCEL_TOKEN`이 설정되지 않았거나 비어있음

## ✅ 해결 방법

### 방법 1: GitHub Repository Secrets 확인 및 설정 (즉시 해결)

1. **GitHub 리포지토리 접속**
   - https://github.com/{owner}/{repo} 로 이동

2. **Settings 탭 클릭**
   - 리포지토리 상단의 "Settings" 탭

3. **Secrets and variables > Actions 메뉴로 이동**
   - 왼쪽 사이드바에서 "Secrets and variables" 클릭
   - "Actions" 서브메뉴 선택

4. **VERCEL_TOKEN 확인**
   - "Repository secrets" 섹션에서 `VERCEL_TOKEN`이 있는지 확인
   - 없거나 비어있다면 추가/수정

5. **VERCEL_TOKEN 추가/수정**
   - "New repository secret" 또는 기존 secret 클릭
   - Name: `VERCEL_TOKEN`
   - Secret: Vercel 대시보드에서 발급한 토큰 값
   - "Add secret" 또는 "Update secret" 클릭

### 방법 2: Vercel 토큰 발급 방법

1. **Vercel 대시보드 접속**
   - https://vercel.com/dashboard

2. **Settings > Tokens 메뉴**
   - 우측 상단 프로필 아이콘 클릭
   - "Settings" 선택
   - 왼쪽 사이드바에서 "Tokens" 클릭

3. **새 토큰 생성**
   - "Create Token" 버튼 클릭
   - Token 이름 입력 (예: "GitHub Actions Deploy")
   - Scope 선택 (보통 "Full Account" 권한 필요)
   - "Create" 클릭
   - **⚠️ 중요: 토큰을 복사해 두세요. 다시 볼 수 없습니다!**

4. **GitHub Repository Secrets에 추가**
   - 방법 1의 4-5단계 참고

### 방법 3: 워크플로우 파일 업데이트 (향후 개선)

워크플로우 템플릿이 개선되어 토큰 검증이 추가되었습니다:

```yaml
- name: Build Project Artifacts
  run: |
    echo "Building project artifacts..."
    # VERCEL_TOKEN 환경 변수 확인
    if [ -z "${{ secrets.VERCEL_TOKEN }}" ]; then
      echo "❌ Error: VERCEL_TOKEN secret is not set in GitHub repository secrets"
      echo "Please set VERCEL_TOKEN in: Repository Settings > Secrets and variables > Actions"
      exit 1
    fi
    export VERCEL_TOKEN="${{ secrets.VERCEL_TOKEN }}"
    vercel build --prod --token="${{ secrets.VERCEL_TOKEN }}"
```

**기존 프로젝트의 워크플로우 파일을 수동으로 업데이트해야 합니다:**

1. `.github/workflows/deploy.yml` 파일 열기
2. "Build Project Artifacts" 단계에 토큰 검증 로직 추가
3. 변경사항 커밋 및 푸시

## 🔍 문제 진단

### GitHub Secrets 확인 방법

1. **GitHub CLI 사용** (설치 필요):
   ```bash
   gh secret list
   ```

2. **GitHub Actions 로그 확인**:
   - Actions 탭 > 실패한 워크플로우 실행 클릭
   - 로그에서 `VERCEL_TOKEN` 관련 메시지 확인

3. **워크플로우 파일 직접 확인**:
   - `.github/workflows/deploy.yml` 파일 확인
   - `secrets.VERCEL_TOKEN` 사용 여부 확인

## 📝 체크리스트

- [ ] GitHub Repository Secrets에 `VERCEL_TOKEN` 설정 확인
- [ ] Vercel 토큰이 유효한지 확인 (만료되지 않았는지)
- [ ] 토큰에 적절한 권한이 있는지 확인
- [ ] 워크플로우 파일이 올바른 secret 이름을 사용하는지 확인
- [ ] 프로젝트가 Vercel에 링크되어 있는지 확인

## 💡 예방 방법

### 1. 프로젝트 생성 시 Integration 사용

Integration을 사용하면 토큰이 자동으로 GitHub Secrets에 설정됩니다:
1. `/dashboard/settings/integrations`에서 Vercel Integration 추가
2. 프로젝트 생성 시 해당 Integration 선택

### 2. 토큰 검증 워크플로우 추가

워크플로우 시작 부분에 토큰 검증 단계 추가:

```yaml
- name: Verify Vercel Token
  run: |
    if [ -z "${{ secrets.VERCEL_TOKEN }}" ]; then
      echo "❌ Error: VERCEL_TOKEN secret is missing"
      exit 1
    fi
    echo "✅ VERCEL_TOKEN is set"
```

## 🔄 관련 파일

- `src/lib/templates.ts`: 워크플로우 템플릿 (개선됨)
- `src/utils/github/project.ts`: 프로젝트 생성 시 Secret 설정
- `api/app/api/project/create/route.ts`: API 서버의 Secret 설정 로직

## ⚠️ 주의사항

1. **토큰 보안**: Vercel 토큰은 매우 민감한 정보입니다. 절대 코드에 직접 작성하지 마세요.
2. **토큰 권한**: 필요한 최소 권한만 부여하세요.
3. **토큰 만료**: 토큰이 만료되면 새로 발급해야 합니다.

## 📚 참고 문서

- [GitHub Secrets 설정](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Vercel 토큰 발급](https://vercel.com/docs/security/api-tokens)
- [Vercel CLI 인증](https://vercel.com/docs/cli#authentication)

