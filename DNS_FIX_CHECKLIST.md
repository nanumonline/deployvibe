# DNS 파킹 해결 체크리스트 (409 에러 해결)

## ✅ 현재 상태 확인

터미널에서 확인한 결과:
```bash
dig NS nanum.online
```

**결과**: 여전히 DNS 파킹 서버
```
ns1.dns-parking.com
ns2.dns-parking.com
```

→ 이것이 **409 Conflict 에러의 근본 원인**입니다!

---

## 📋 해결 단계별 체크리스트

### 1단계: Hostinger 네임서버 확인

- [ ] Hostinger 계정에 로그인
- [ ] cPanel 또는 Domain 관리 페이지 접속
- [ ] `nanum.online` 도메인 선택
- [ ] 네임서버 정보 확인 및 복사

**확인 위치**:
- Hostinger hPanel → Domain → DNS Zone Editor
- 또는 Domain → Manage → Nameservers

**예상 네임서버**:
```
ns1.dns.hostinger.com
ns2.dns.hostinger.com
```
(정확한 값은 Hostinger 계정에서 확인하세요!)

---

### 2단계: 도메인 등록 기관 찾기

`nanum.online` 도메인을 구매한 곳 확인:

- [ ] Hostinger에서 구매했는지 확인
- [ ] 다른 등록 기관(GoDaddy, Namecheap 등)에서 구매했는지 확인

**확인 방법**:
```bash
whois nanum.online | grep -i registrar
```

또는 온라인: https://whois.net

---

### 3단계: 네임서버 변경

#### Case A: Hostinger에서 도메인을 구매한 경우

- [ ] Hostinger hPanel → Domain 접속
- [ ] `nanum.online` 선택
- [ ] "Nameservers" 또는 "DNS" 섹션 찾기
- [ ] Hostinger 네임서버로 설정되어 있는지 확인
- [ ] 파킹 서버로 되어 있다면 Hostinger 네임서버로 변경

#### Case B: 다른 등록 기관에서 구매한 경우

1. **도메인 등록 기관 접속**
   - [ ] 로그인
   - [ ] 도메인 관리 페이지로 이동

2. **네임서버 변경**
   - [ ] `nanum.online` 도메인 선택
   - [ ] "DNS Settings" 또는 "Nameservers" 클릭
   - [ ] 현재 설정 확인 (파킹 서버)
   - [ ] Hostinger 네임서버로 변경
     ```
     ns1.dns.hostinger.com  (또는 Hostinger에서 제공한 값)
     ns2.dns.hostinger.com  (또는 Hostinger에서 제공한 값)
     ```
   - [ ] 변경사항 저장

---

### 4단계: DNS 전파 확인

변경 후 전파가 완료될 때까지 대기:

- [ ] 변경 완료 후 1시간 대기
- [ ] 터미널에서 다시 확인:
  ```bash
  dig NS nanum.online
  ```

**올바른 결과 (전파 완료)**:
```
nanum.online.    IN    NS    ns1.dns.hostinger.com.
nanum.online.    IN    NS    ns2.dns.hostinger.com.
```

**문제 있는 결과 (아직 파킹)**:
```
nanum.online.    IN    NS    ns1.dns-parking.com.
nanum.online.    IN    NS    ns2.dns-parking.com.
```

**전파 시간**:
- 최소: 1-2시간
- 일반: 24-48시간
- 최대: 72시간

---

### 5단계: 전파 완료 후 확인

네임서버 변경이 완료되면:

- [ ] 브라우저에서 `https://nanum.online` 접속
- [ ] 409 에러가 사라졌는지 확인
- [ ] 정상 작동 확인

---

## 🔍 현재 상태 확인 명령어

### 네임서버 확인
```bash
dig NS nanum.online
```

### 전 세계 DNS 전파 확인
온라인 도구:
- https://dnschecker.org/#NS/nanum.online
- 여러 위치에서 전파 상태 확인 가능

### 도메인 등록 기관 확인
```bash
whois nanum.online | grep -i registrar
```

---

## 💡 Hostinger 네임서버 찾는 방법

### 방법 1: Hostinger hPanel

1. Hostinger 계정 로그인
2. **Domain** 메뉴 클릭
3. `nanum.online` 도메인 찾기
4. **"DNS Zone"** 또는 **"Nameservers"** 클릭
5. 네임서버 정보 확인

### 방법 2: Hostinger 지원팀 문의

네임서버 정보를 찾을 수 없으면:

**문의 내용**:
```
안녕하세요,

nanum.online 도메인을 Hostinger 호스팅에 연결하려고 합니다.
현재 네임서버가 파킹 서버(dns-parking.com)로 설정되어 있어서
409 에러가 발생하고 있습니다.

다음을 알려주시기 바랍니다:
1. nanum.online 도메인에 설정해야 할 네임서버 주소
2. 네임서버 변경 방법

감사합니다.
```

---

## ⚠️ 중요 사항

1. **네임서버 변경 후 즉시 반영되지 않음**
   - DNS 전파 시간 필요 (24-48시간)
   - 전파 중에는 여전히 파킹 페이지가 보일 수 있음

2. **Hostinger에서 도메인을 구매했다면**
   - 이미 올바른 네임서버로 설정되어 있을 수 있음
   - DNS 설정만 확인하면 됨

3. **다른 등록 기관에서 구매했다면**
   - 반드시 네임서버 변경 필요
   - 변경 후 전파 대기 필요

---

## 🎯 빠른 참조

### 변경 전 (현재 상태)
```
ns1.dns-parking.com
ns2.dns-parking.com
→ 409 Conflict 에러 발생
```

### 변경 후 (목표)
```
ns1.dns.hostinger.com  (또는 Hostinger 네임서버)
ns2.dns.hostinger.com  (또는 Hostinger 네임서버)
→ 정상 작동
```

---

## 📞 도움이 필요하면

- [상세 DNS 설정 가이드](./docs/deployment/HOSTINGER_DNS_SETUP.md)
- [409 에러 해결 가이드](./docs/troubleshooting/HOSTINGER_409_CONFLICT_FIX.md)
- Hostinger 지원팀 문의

