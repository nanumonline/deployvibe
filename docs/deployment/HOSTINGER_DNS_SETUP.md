# Hostinger DNS 설정 가이드 (409 에러 해결)

## ❌ 문제 발견

도메인의 네임서버가 여전히:
- `ns1.dns-parking.com`
- `ns2.dns-parking.com`

로 설정되어 있습니다. 이것은 **도메인 파킹 상태**를 의미하며, 실제 호스팅 서버로 연결되지 않아서 409 Conflict 에러가 발생할 수 있습니다.

---

## ✅ 해결 방법: Hostinger 네임서버로 변경

### 방법 1: 네임서버 변경 (권장)

도메인을 Hostinger에서 관리하는 경우:

1. **도메인 등록 기관(Registrar) 접속**
   - 도메인을 구매한 곳 (예: GoDaddy, Namecheap, Hostinger 등)
   - 로그인

2. **도메인 관리 섹션으로 이동**
   - 도메인 목록에서 `nanum.online` 찾기
   - "DNS 설정" 또는 "Nameservers" 클릭

3. **Hostinger 네임서버로 변경**
   
   Hostinger에서 제공하는 네임서버 확인:
   - Hostinger cPanel → Domain → DNS 설정
   - 또는 Hostinger 이메일에서 확인
   
   일반적인 Hostinger 네임서버:
   ```
   ns1.dns-parking.com → ns1.dns.hostinger.com (또는 Hostinger가 제공한 네임서버)
   ns2.dns-parking.com → ns2.dns.hostinger.com
   ```
   
   **정확한 네임서버는 Hostinger 계정에서 확인하세요!**

4. **네임서버 변경 저장**
   - 변경사항 저장
   - DNS 전파 대기 (보통 24-48시간, 최대 몇 분)

---

### 방법 2: DNS 레코드 직접 설정 (네임서버 변경 불가 시)

네임서버를 변경할 수 없는 경우, DNS 레코드를 직접 설정:

1. **도메인 등록 기관에서 DNS 레코드 설정**

2. **Hostinger에서 서버 IP 확인**
   - Hostinger cPanel → Domain → DNS 설정
   - 또는 Hostinger 지원팀에 문의

3. **A 레코드 추가**
   ```
   Type: A
   Name: @ (또는 빈 값)
   Value: [Hostinger 서버 IP 주소]
   TTL: 3600 (또는 기본값)
   ```

4. **www 서브도메인용 CNAME 레코드 추가** (선택사항)
   ```
   Type: CNAME
   Name: www
   Value: nanum.online (또는 @)
   TTL: 3600
   ```

---

## 🔍 Hostinger에서 네임서버 확인 방법

### Hostinger cPanel에서:

1. **Hostinger 계정에 로그인**
2. **"Domain" 또는 "DNS" 섹션 찾기**
3. **도메인 선택**
4. **네임서버 정보 확인**

일반적으로 다음과 같은 형식:
```
ns1.dns.hostinger.com
ns2.dns.hostinger.com
ns3.dns.hostinger.com
ns4.dns.hostinger.com
```

또는:
```
dns1.registrar-servers.com
dns2.registrar-servers.com
```

**정확한 네임서버는 Hostinger 계정에서 확인해야 합니다!**

---

## 📋 DNS 설정 체크리스트

### 도메인 등록 기관에서:

- [ ] 네임서버가 파킹 서버(`dns-parking.com`)가 아님
- [ ] Hostinger 네임서버로 변경됨
- [ ] 변경사항 저장됨
- [ ] DNS 전파 대기 중 (24-48시간)

### Hostinger cPanel에서:

- [ ] 도메인이 Hostinger에 추가됨
- [ ] `public_html` 디렉토리에 파일이 업로드됨
- [ ] SSL 인증서가 설정됨 (HTTPS 작동)

---

## ⏱️ DNS 전파 시간

네임서버 변경 후:

- **최소**: 1-2시간
- **일반**: 24-48시간
- **최대**: 72시간

전파가 완료되기 전에는 여전히 파킹 페이지가 표시될 수 있습니다.

---

## 🔧 DNS 전파 확인 방법

### 온라인 도구 사용:

1. **DNS Checker**: https://dnschecker.org
   - 도메인 입력: `nanum.online`
   - 레코드 타입: NS (Nameservers)
   - 전 세계 서버에서 확인

2. **What's My DNS**: https://www.whatsmydns.net

### 터미널에서 확인:

```bash
# 네임서버 확인
dig NS nanum.online

# 또는
nslookup -type=NS nanum.online
```

**올바른 결과 예시**:
```
nanum.online.    IN    NS    ns1.dns.hostinger.com.
nanum.online.    IN    NS    ns2.dns.hostinger.com.
```

**문제 있는 결과 (파킹 서버)**:
```
nanum.online.    IN    NS    ns1.dns-parking.com.
nanum.online.    IN    NS    ns2.dns-parking.com.
```

---

## 💡 409 에러와 DNS 파킹의 관계

**DNS 파킹 상태**:
- 도메인이 실제 호스팅 서버로 연결되지 않음
- 파킹 페이지 서버로 연결됨
- 실제 `public_html` 파일에 접근할 수 없음
- → 409 Conflict 또는 다른 에러 발생 가능

**해결 후**:
- 도메인이 Hostinger 서버로 연결됨
- `public_html`의 실제 파일에 접근 가능
- 정상 작동

---

## 🚨 긴급 조치

409 에러가 계속 발생하면:

1. **네임서버 변경 확인** (가장 중요!)
   - 파킹 서버가 아닌 Hostinger 네임서버로 변경

2. **DNS 전파 대기**
   - 변경 후 24-48시간 대기

3. **임시 해결책**
   - Hostinger IP 주소로 직접 접속 테스트
   - 또는 서브도메인 사용

---

## 📞 Hostinger 지원팀 문의

네임서버를 확인할 수 없거나 문제가 계속되면:

**문의 내용**:
```
안녕하세요,

nanum.online 도메인을 Hostinger 호스팅에 연결하려고 합니다.

현재 문제:
- 도메인 네임서버가 ns1.dns-parking.com, ns2.dns-parking.com으로 설정되어 있음
- 409 Conflict 에러 발생

확인 부탁드립니다:
1. nanum.online 도메인에 설정해야 할 네임서버 정보
2. 또는 DNS A 레코드 설정 방법

감사합니다.
```

---

## 🎯 결론

**409 Conflict 에러의 주요 원인**: 도메인이 파킹 서버에 연결되어 있어서 실제 호스팅 서버에 접근할 수 없음

**해결책**: Hostinger 네임서버로 변경하고 DNS 전파를 기다림

---

## 📚 참고 자료

- [Hostinger DNS 설정 문서](https://www.hostinger.com/tutorials/how-to-change-nameservers)
- [Hostinger 배포 가이드](./HOSTINGER_DEPLOYMENT_GUIDE.md)
- [409 Conflict 해결 가이드](../troubleshooting/HOSTINGER_409_CONFLICT_FIX.md)

