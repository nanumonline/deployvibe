# Hostinger DNS 레코드 분석 및 정리 가이드

## 📋 현재 DNS 레코드 상태

Hostinger DNS Zone에서 확인한 레코드들을 분석하고 정리합니다.

---

## 🔍 주요 레코드 분석

### ✅ 필수 레코드 (유지해야 할 것들)

#### 1. 루트 도메인 A 레코드
```
Type: A
Name: @
Value: 185.158.133.1
TTL: 300
```
**상태**: ✅ **필수** - `nanum.online`이 Hostinger 서버를 가리킵니다

#### 2. www 서브도메인 CNAME
```
Type: CNAME
Name: www
Value: www.nanum.online.cdn.hstgr.net
TTL: 300
```
**상태**: ✅ **필수** - `www.nanum.online`이 CDN을 통해 작동합니다

#### 3. CAA 레코드 (SSL 인증서 관련)
```
Type: CAA
Name: @
Value: 여러 SSL 인증서 발급 기관들
```
**상태**: ✅ **유지** - SSL 인증서 발급을 위한 보안 레코드

---

### ⚠️ Lovable 관련 레코드 (정리가 필요한 것들)

다음 레코드들은 Lovable AI 배포와 관련된 것으로 보이며, Hostinger 배포에서는 필요하지 않을 수 있습니다:

#### 1. Lovable TXT 레코드들
```
_lovable.deploy → "lovable_verify=..."
_lovable.tts → "lovable_verify=..."
_lovable.size → "lovable_verify=..."
_lovable → "lovable_verify=..."
```
**분석**: 
- Lovable AI가 도메인 소유권을 확인하기 위한 레코드
- Hostinger에서만 배포한다면 **삭제 가능**
- Lovable과 Hostinger를 동시에 사용한다면 **유지**

#### 2. 서브도메인 A 레코드들
```
deploy → 185.158.133.1
tts → 185.158.133.1
size → 185.158.133.1
```
**분석**:
- Lovable 관련 서브도메인으로 보임
- 사용하지 않는다면 **삭제 가능**
- 나중에 필요할 수 있으니 **유지**도 가능

#### 3. 와일드카드 A 레코드
```
Type: A
Name: *
Value: 185.158.133.1
TTL: 300
```
**분석**:
- 모든 서브도메인을 Hostinger 서버로 라우팅
- **주의**: 다른 서비스와 충돌할 수 있음
- 필요하지 않다면 **삭제 고려**

---

## 🎯 권장 정리 사항

### 시나리오 1: Hostinger만 사용 (Lovable 사용 안 함)

**삭제 가능한 레코드**:
- ✅ 모든 `_lovable.*` TXT 레코드
- ✅ `deploy`, `tts`, `size` 서브도메인 A 레코드
- ✅ 와일드카드 `*` A 레코드 (선택사항)

**유지해야 할 레코드**:
- ✅ `@` (루트 도메인) A 레코드
- ✅ `www` CNAME 레코드
- ✅ CAA 레코드들

### 시나리오 2: Hostinger + Lovable 동시 사용

**유지해야 할 레코드**:
- ✅ 모든 레코드 유지
- ✅ Lovable TXT 레코드들 유지

---

## ⚠️ 409 에러와의 관계

### 가능한 원인

1. **와일드카드 레코드 충돌**
   - `*` A 레코드가 모든 서브도메인을 잡아서 충돌 가능
   - 필요한 서브도메인만 명시적으로 설정하는 것이 좋음

2. **DNS 전파 문제**
   - 네임서버가 여전히 `dns-parking.com`인 경우
   - 이 DNS 레코드들이 실제로 작동하지 않을 수 있음

3. **중복 레코드**
   - 같은 이름의 레코드가 여러 개 있을 수 있음
   - 중복 제거 필요

---

## ✅ 권장 정리 작업

### 1단계: 네임서버 확인 (가장 중요!)

먼저 네임서버가 올바르게 설정되었는지 확인:

```bash
dig NS nanum.online
```

**문제 있는 결과** (아직 파킹):
```
ns1.dns-parking.com
ns2.dns-parking.com
```

**올바른 결과**:
```
ns1.dns.hostinger.com (또는 Hostinger 네임서버)
ns2.dns.hostinger.com
```

**→ 네임서버가 파킹 서버로 되어 있으면 DNS 레코드가 작동하지 않습니다!**

---

### 2단계: 필수 레코드만 남기기

Hostinger에서만 배포한다면:

**유지할 레코드**:
1. `@` A 레코드 → `185.158.133.1`
2. `www` CNAME 레코드
3. CAA 레코드들

**삭제 고려**:
- Lovable TXT 레코드들 (사용 안 함)
- `deploy`, `tts`, `size` A 레코드 (사용 안 함)
- 와일드카드 `*` A 레코드 (충돌 가능)

---

### 3단계: 중복 레코드 확인

같은 이름의 레코드가 여러 개 있는지 확인:
- `_lovable` TXT 레코드가 2개 있음
- 중복 제거 필요

---

## 🔧 실제 정리 방법

### Hostinger DNS Zone Editor에서:

1. **불필요한 레코드 삭제**:
   - Lovable TXT 레코드들 (사용 안 함)
   - 서브도메인 A 레코드들 (사용 안 함)
   - 와일드카드 `*` A 레코드 (충돌 가능)

2. **중복 레코드 제거**:
   - `_lovable` TXT 레코드 중 하나만 유지

3. **필수 레코드 확인**:
   - `@` A 레코드 존재 확인
   - `www` CNAME 레코드 존재 확인

---

## 📝 최종 권장 DNS 설정

### 최소한의 설정 (Hostinger만 사용)

```
@    A      185.158.133.1         300
www  CNAME  www.nanum.online.cdn.hstgr.net  300
@    CAA    (SSL 인증서 관련 레코드들)
```

### Lovable과 함께 사용하는 경우

```
@    A      185.158.133.1         300
www  CNAME  www.nanum.online.cdn.hstgr.net  300
_lovable.*  TXT   (Lovable 인증 레코드들)
@    CAA    (SSL 인증서 관련 레코드들)
```

---

## 🚨 중요: 네임서버 먼저 확인!

DNS 레코드를 정리하기 전에:

1. **네임서버가 올바른지 확인**
   ```bash
   dig NS nanum.online
   ```
   
2. **파킹 서버가 아닌지 확인**
   - `dns-parking.com`이 아닌 Hostinger 네임서버여야 함

3. **네임서버가 올바르면** → DNS 레코드 정리
4. **네임서버가 파킹이면** → 네임서버 먼저 변경!

---

## 💡 요약

### 현재 상태
- DNS 레코드는 설정되어 있음
- 하지만 네임서버가 파킹 서버면 작동하지 않음
- Lovable 관련 레코드가 많음

### 권장 작업 순서
1. **네임서버 확인** (가장 중요!)
2. 네임서버가 올바르면 → DNS 레코드 정리
3. 네임서버가 파킹이면 → 네임서버 먼저 변경

### 정리 후 기대 효과
- 409 에러 해결
- 불필요한 레코드 제거
- DNS 설정 최적화

---

## 📚 참고 자료

- [DNS 설정 가이드](./HOSTINGER_DNS_SETUP.md)
- [409 에러 해결 가이드](../troubleshooting/HOSTINGER_409_CONFLICT_FIX.md)
- [다중 배포 가이드](./MULTIPLE_DEPLOYMENT_GUIDE.md)

