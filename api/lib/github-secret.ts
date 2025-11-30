import sodium from "libsodium-wrappers";

/**
 * GitHub Secret 암호화 유틸리티 (서버 사이드)
 * 
 * GitHub Actions Secrets를 안전하게 암호화하기 위한 유틸리티 함수들입니다.
 * GitHub의 Public Key를 사용하여 LibSodium의 crypto_box_seal을 통해 암호화합니다.
 */

/**
 * 평문 텍스트를 GitHub가 이해할 수 있는 암호화된 문자열로 변환합니다.
 * 
 * @param key - GitHub Public Key (Base64 인코딩된 문자열)
 * @param value - 암호화할 평문 텍스트 (Secret 값)
 * @returns 암호화된 Base64 문자열
 */
export async function encryptSecret(key: string, value: string): Promise<string> {
  try {
    await sodium.ready;

    const binkey = sodium.from_base64(key, sodium.base64_variants.ORIGINAL);
    const binsec = sodium.from_string(value);
    const encBytes = sodium.crypto_box_seal(binsec, binkey);

    return sodium.to_base64(encBytes, sodium.base64_variants.ORIGINAL);
  } catch (error: any) {
    throw new Error(`Failed to encrypt secret: ${error.message || "Unknown error"}`);
  }
}

