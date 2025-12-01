# Vercel CLI 설치 및 사용 가이드

## ✅ Vercel CLI 설치 완료!

Vercel CLI가 설치되었습니다. PATH 설정 문제로 `vercel` 명령어를 직접 실행할 수 없으므로, `npx`를 사용하거나 PATH를 설정해야 합니다.

## 🚀 빠른 사용 방법

### 방법 1: npx 사용 (즉시 사용 가능)

`npx`를 사용하면 별도 PATH 설정 없이 바로 사용할 수 있습니다:

```bash
# 버전 확인
npx vercel --version

# 로그인
npx vercel login

# 프로젝트 링크
npx vercel link

# 기타 명령어도 동일하게
npx vercel <command>
```

### 방법 2: PATH 설정 (영구적 해결)

PATH에 npm 전역 bin 경로를 추가하면 `vercel` 명령어를 직접 사용할 수 있습니다.

#### 1단계: 현재 npm 전역 bin 경로 확인

```bash
npm config get prefix
```

출력: `/Users/june/.npm-global`

#### 2단계: zsh 설정 파일에 PATH 추가

```bash
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc
```

#### 3단계: 설정 파일 다시 로드

```bash
source ~/.zshrc
```

#### 4단계: 확인

```bash
vercel --version
```

이제 `vercel` 명령어를 직접 사용할 수 있습니다!

---

## 📝 Vercel 프로젝트 링크 방법

### 1단계: GitHub 레포지토리로 이동

```bash
cd /path/to/your/github/repo
```

예:
```bash
cd ~/Documents/GitHub/your-repo-name
```

### 2단계: Vercel에 로그인

```bash
npx vercel login
```

또는 PATH 설정 후:

```bash
vercel login
```

브라우저가 열리면 Vercel 계정으로 로그인합니다.

### 3단계: 프로젝트 링크

```bash
npx vercel link
```

또는 PATH 설정 후:

```bash
vercel link
```

질문에 답변:
- **Set up and deploy?** → `No` (DeployVibe가 배포를 관리)
- **Which scope?** → 본인 계정 선택
- **Link to existing project?** → `No` (새 프로젝트 생성)
- **What's your project's name?** → 원하는 프로젝트명 입력
- **In which directory is your code located?** → `./` (Enter)

### 4단계: 확인

프로젝트가 성공적으로 링크되면 `.vercel/project.json` 파일이 생성됩니다.

---

## 🔍 유용한 Vercel CLI 명령어

### 프로젝트 목록 확인

```bash
npx vercel ls
```

### 현재 프로젝트 정보 확인

```bash
npx vercel inspect
```

### 환경 변수 가져오기

```bash
npx vercel env pull .env.local
```

### 배포 상태 확인

```bash
npx vercel ls --debug
```

---

## ⚠️ 문제 해결

### "command not found: vercel"

**해결책 1**: `npx` 사용
```bash
npx vercel --version
```

**해결책 2**: PATH 설정
```bash
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### "Project not found"

- Vercel 대시보드에서 프로젝트가 생성되었는지 확인
- GitHub 레포지토리가 Vercel과 연결되었는지 확인
- `vercel link` 명령어로 다시 링크 시도

### "Authentication required"

```bash
npx vercel login
```

---

## 📚 다음 단계

1. ✅ Vercel CLI 설치 완료
2. ⏭️ **다음**: 프로젝트 링크 (`npx vercel link`)
3. ⏭️ **그 다음**: DeployVibe에서 프로젝트 생성

---

## 💡 팁

- **개발 중**: `npx vercel` 사용 (PATH 설정 불필요)
- **자주 사용**: PATH 설정 후 `vercel` 직접 사용
- **자동화**: 스크립트에서는 전체 경로 사용: `/Users/june/.npm-global/bin/vercel`

