import sodium from "libsodium-wrappers";

/**
 * Integration 토큰 복호화 유틸리티 (서버 사이드)
 * 
 * 클라이언트에서 암호화된 토큰을 서버에서 복호화합니다.
 */

/**
 * 사용자별 암호화 키를 생성합니다.
 * 클라이언트와 동일한 방식으로 키를 생성합니다.
 * 
 * @param userId - 사용자 ID
 * @returns 암호화 키 (Base64)
 */
async function getEncryptionKey(userId: string): Promise<string> {
  await sodium.ready;
  
  const keyMaterial = `deployvibe-integration-key-${userId}`;
  const hash = sodium.crypto_generichash(32, keyMaterial);
  return sodium.to_base64(hash, sodium.base64_variants.ORIGINAL);
}

/**
 * 암호화된 토큰을 복호화합니다.
 * 
 * @param encryptedToken - 암호화된 토큰 (Base64)
 * @param userId - 사용자 ID
 * @returns 복호화된 토큰 (평문)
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

