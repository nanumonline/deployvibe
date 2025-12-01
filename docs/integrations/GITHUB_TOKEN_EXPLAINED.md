# GitHub 토큰 자동 저장 메커니즘

## 핵심 답변

**❌ 아니요. GitHub 로그인 스위칭 시 토큰을 각각 등록할 필요는 없습니다.**

Supabase OAuth를 통해 GitHub로 로그인하면, **자동으로** `provider_token`이 세션에 저장됩니다. 별도의 등록 과정은 필요하지 않습니다.

## 두 가지 토큰 개념

이 프로젝트에는 **두 가지 다른 종류의 토큰**이 있습니다:

### 1. GitHub 토큰 (자동 저장) ✅

**용도**: GitHub API 접근 (레포지토리 조회, 워크플로우 실행 등)

**저장 방식**: 
- Supabase OAuth 로그인 시 **자동으로** `session.provider_token`에 저장
- 각 GitHub 계정마다 자동으로 처리됨
- 수동 등록 불필요

**저장 위치**: 
```typescript
session.provider_token  // 브라우저 LocalStorage에 자동 저장
```

**동작 방식**:
1. 사용자가 "GitHub로 로그인" 클릭
2. GitHub OAuth 승인
3. Supabase가 콜백에서 GitHub Access Token을 받음
4. **자동으로** 세션에 `provider_token`으로 저장
5. 모든 GitHub API 호출에 이 토큰 사용

### 2. 배포 프로바이더 토큰 (수동 등록) 🔑

**용도**: Vercel, Netlify, Cloudflare 등 배포 서비스 API 접근

**저장 방식**:
- `/dashboard/settings/integrations` 페이지에서 **수동으로** 등록
- 암호화되어 `integrations` 테이블에 저장
- 각 계정(예: "Personal Vercel", "Company Netlify")마다 별도 등록

**저장 위치**:
```sql
-- Supabase 데이터베이스
integrations 테이블
- encrypted_token (암호화된 토큰)
- provider (vercel, netlify, cloudflare)
- alias (사용자가 붙인 이름)
```

## 로그인 스위칭 시 동작

### GitHub 계정 A → 계정 B로 전환 시

1. **기존 세션 완전 삭제** (`Login.tsx`에서 `signOut()` 호출)
   - 계정 A의 토큰이 LocalStorage에서 **완전히 삭제**됨
   
2. **새 GitHub 계정으로 로그인**
   - Supabase가 계정 B의 OAuth 콜백을 처리
   
3. **새 토큰이 자동 저장**
   - 계정 B의 토큰이 `session.provider_token`에 저장됨
   - **계정 A의 토큰은 이미 삭제되었으므로, 추가되는 것이 아니라 교체됨**
   - **수동 등록 불필요**

**⚠️ 중요**: 
- **동시에 두 계정의 토큰이 등록되는 것이 아닙니다**
- **한 번에 하나의 GitHub 계정만** 사용 가능
- 계정 A의 토큰이 **삭제**되고 → 계정 B의 토큰이 **저장**됨

### 잠재적 문제

때로는 로그인 스위칭 시 토큰이 즉시 저장되지 않을 수 있습니다:

1. **Supabase가 토큰을 저장하는 데 시간이 걸림**
   - OAuth 콜백 처리 후 LocalStorage에 저장하는 과정
   - 일반적으로 1-2초 소요

2. **세션 충돌**
   - 기존 세션이 완전히 정리되지 않은 상태에서 새 로그인
   - LocalStorage에 두 세션이 섞일 수 있음

3. **브라우저 캐시 문제**
   - 오래된 세션 정보가 캐시에 남아있을 수 있음

## 자동 복구 메커니즘

현재 구현된 자동 복구 기능:

### 1. AuthCallback에서 자동 검증
```typescript
// OAuth 콜백 후 자동으로 토큰 확인
- 토큰이 없으면 자동으로 세션 갱신 시도
- 여전히 없으면 2초 추가 대기 후 재확인
- 그래도 없으면 에러 메시지와 함께 재로그인 안내
```

### 2. 각 페이지에서 자동 갱신
```typescript
// Deployments, Redeploy 등에서 사용
- GitHub 토큰이 없으면 자동으로 refreshSession() 시도
- 갱신 성공 시 자동으로 재시도
```

## 실제 사용 예시

### 시나리오 1: 첫 로그인
```
1. 사용자가 "GitHub로 로그인" 클릭
2. GitHub OAuth 승인
3. ✅ session.provider_token 자동 저장
4. 바로 GitHub API 사용 가능 (레포지토리 조회, 배포 등)
```

### 시나리오 2: 계정 전환
```
1. 사용자가 이미 GitHub 계정 A로 로그인됨
   → session.provider_token = "계정 A의 토큰"

2. "Switch GitHub Account" 클릭
   → signOut() 호출
   → 계정 A의 토큰 완전 삭제 ❌
   → session.provider_token = null

3. GitHub 계정 B로 로그인
   → OAuth 승인

4. ✅ 계정 B의 토큰이 자동 저장
   → session.provider_token = "계정 B의 토큰" (새로 저장)
   
5. 계정 B의 레포지토리 접근 가능
   → 계정 A의 토큰은 이미 삭제되었으므로 접근 불가
```

### 시나리오 3: 배포 프로바이더 토큰 등록
```
1. 사용자가 Vercel 토큰을 등록하고 싶음
2. /dashboard/settings/integrations 접속
3. "Add Provider" → "Vercel" 선택
4. Vercel API Token 입력
5. ✅ integrations 테이블에 암호화되어 저장
6. 이 토큰은 수동 등록이지만, GitHub 토큰과는 별개
```

## 요약

| 항목 | GitHub 토큰 | 배포 프로바이더 토큰 |
|------|------------|-------------------|
| **자동/수동** | ✅ 자동 | 🔑 수동 |
| **저장 위치** | `session.provider_token` (LocalStorage) | `integrations` 테이블 (DB) |
| **계정 전환 시** | **이전 토큰 삭제 후 새 토큰 저장** | 유지 (각 계정별로 관리) |
| **동시 저장** | ❌ **한 번에 하나만** | ✅ 여러 개 동시 저장 가능 |
| **등록 필요** | ❌ 불필요 (자동) | ✅ 필요 |
| **용도** | GitHub API | Vercel/Netlify API |

## FAQ

### Q: GitHub 계정을 바꿀 때마다 토큰을 다시 등록해야 하나요?
**A**: 아니요. GitHub 토큰은 자동으로 교체됩니다. 다만 배포 프로바이더 토큰(Vercel, Netlify 등)은 별도로 관리되므로, 필요시 재등록할 수 있습니다.

### Q: 로그인 스위칭 후 토큰이 없다는 에러가 나요
**A**: 
1. 브라우저를 완전히 닫고 다시 열기
2. LocalStorage 클리어 후 재로그인
3. 콘솔 로그 확인 (F12 > Console)
4. 자동 갱신이 실패하면 수동으로 재로그인

### Q: 여러 GitHub 계정을 동시에 사용할 수 있나요?
**A**: 아니요. 한 번에 하나의 GitHub 계정만 사용할 수 있습니다. 

- 계정 전환 시: 기존 계정의 세션이 **완전히 삭제**되고, 새 계정의 세션이 **생성**됩니다
- **두 계정의 토큰이 동시에 등록되는 것이 아닙니다**
- 이전 계정의 토큰은 LocalStorage에서 **삭제**되고, 새 계정의 토큰만 **저장**됩니다

### Q: A 계정의 토큰과 B 계정의 토큰이 각각 등록되어야 하나요?
**A**: 아니요. 각각 등록되는 것이 아닙니다.

- **교체 방식**: 계정 A → 계정 B로 전환 시
  1. 계정 A의 토큰 **삭제** ❌
  2. 계정 B의 토큰 **저장** ✅
  
- **동시 저장 불가**: 한 번에 하나의 GitHub 계정만 사용 가능
- 배포 프로바이더 토큰(Vercel, Netlify)은 별도로 여러 개 저장 가능하지만, GitHub 토큰은 하나만 저장됨

## 관련 문서

- [GitHub Token Troubleshooting](./GITHUB_TOKEN_TROUBLESHOOTING.md)
- [Integrations Hub Guide](./INTEGRATIONS_HUB_GUIDE.md) (작성 필요)

