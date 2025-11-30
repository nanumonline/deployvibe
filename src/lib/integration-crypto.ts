import sodium from "libsodium-wrappers";

/**
 * Integration 토큰 암호화/복호화 유틸리티
 * 
 * Supabase에 저장하기 전에 클라이언트 측에서 토큰을 암호화합니다.
 * 사용 시에는 복호화하여 사용합니다.
 * 
 * 주의: 이 방식은 클라이언트 측 암호화이므로, 완벽한 보안을 위해서는
 * Supabase Edge Function을 사용한 서버 측 암호화를 권장합니다.
 */

/**
 * 사용자별 암호화 키를 생성합니다.
 * 실제 프로덕션에서는 더 안전한 키 관리 방식을 사용해야 합니다.
 * 
 * @param userId - 사용자 ID
 * @returns 암호화 키 (Base64)
 */
async function getEncryptionKey(userId: string): Promise<string> {
  await sodium.ready;
  
  // 사용자 ID를 기반으로 키 생성 (실제로는 더 안전한 방식 사용 권장)
  // 예: Supabase의 사용자 메타데이터에서 키를 가져오거나, 
  // Edge Function에서 관리하는 키를 사용
  const keyMaterial = `deployvibe-integration-key-${userId}`;
  const hash = sodium.crypto_generichash(32, keyMaterial);
  return sodium.to_base64(hash, sodium.base64_variants.ORIGINAL);
}

/**
 * 평문 토큰을 암호화합니다.
 * 
 * @param token - 암호화할 토큰 (평문)
 * @param userId - 사용자 ID
 * @returns 암호화된 토큰 (Base64)
 * 
 * @example
 * ```typescript
 * const encrypted = await encryptToken("vercel_xxxxx", "user-id");
 * // Supabase에 저장
 * ```
 */
export async function encryptToken(token: string, userId: string): Promise<string> {
  try {
    await sodium.ready;
    
    const key = await getEncryptionKey(userId);
    const keyBytes = sodium.from_base64(key, sodium.base64_variants.ORIGINAL);
    
    // Nonce 생성 (매번 다른 값)
    const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
    
    // 토큰을 바이트로 변환
    const tokenBytes = sodium.from_string(token);
    
    // 암호화
    const encrypted = sodium.crypto_secretbox_easy(tokenBytes, nonce, keyBytes);
    
    // Nonce와 암호화된 데이터를 결합하여 저장
    const combined = new Uint8Array(nonce.length + encrypted.length);
    combined.set(nonce, 0);
    combined.set(encrypted, nonce.length);
    
    return sodium.to_base64(combined, sodium.base64_variants.ORIGINAL);
  } catch (error: any) {
    throw new Error(`Failed to encrypt token: ${error.message || "Unknown error"}`);
  }
}

/**
 * 암호화된 토큰을 복호화합니다.
 * 
 * @param encryptedToken - 암호화된 토큰 (Base64)
 * @param userId - 사용자 ID
 * @returns 복호화된 토큰 (평문)
 * 
 * @example
 * ```typescript
 * const decrypted = await decryptToken(encryptedToken, "user-id");
 * // GitHub Secrets에 사용
 * ```
 */
export async function decryptToken(encryptedToken: string, userId: string): Promise<string> {
  try {
    await sodium.ready;
    
    const key = await getEncryptionKey(userId);
    const keyBytes = sodium.from_base64(key, sodium.base64_variants.ORIGINAL);
    
    // Base64 디코딩
    const combined = sodium.from_base64(encryptedToken, sodium.base64_variants.ORIGINAL);
    
    // Nonce와 암호화된 데이터 분리
    const nonce = combined.slice(0, sodium.crypto_secretbox_NONCEBYTES);
    const encrypted = combined.slice(sodium.crypto_secretbox_NONCEBYTES);
    
    // 복호화
    const decrypted = sodium.crypto_secretbox_open_easy(encrypted, nonce, keyBytes);
    
    return sodium.to_string(decrypted);
  } catch (error: any) {
    throw new Error(`Failed to decrypt token: ${error.message || "Unknown error"}`);
  }
}

/**
 * 토큰의 마지막 4자리만 표시 (보안을 위해)
 * 
 * @param token - 토큰 (평문 또는 암호화된 토큰)
 * @returns 마지막 4자리 (예: "...ab12")
 */
export function maskToken(token: string): string {
  if (!token || token.length < 4) return "****";
  return `...${token.slice(-4)}`;
}

