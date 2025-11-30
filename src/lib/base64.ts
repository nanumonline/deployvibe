/**
 * 브라우저 호환 Base64 인코딩 유틸리티
 * 
 * Node.js의 Buffer 대신 브라우저에서 사용할 수 있는 Base64 인코딩 함수들입니다.
 */

/**
 * 문자열을 Base64로 인코딩합니다 (브라우저 호환)
 * 
 * @param str - 인코딩할 문자열
 * @returns Base64 인코딩된 문자열
 */
export function encodeBase64(str: string): string {
  // 브라우저 환경에서는 btoa 사용
  if (typeof window !== "undefined" && typeof btoa !== "undefined") {
    try {
      // UTF-8 문자열을 올바르게 인코딩하기 위해 먼저 UTF-8 바이트로 변환
      const utf8Bytes = new TextEncoder().encode(str);
      // 바이너리를 Base64로 변환
      let binary = "";
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      return btoa(binary);
    } catch (e) {
      // 폴백: 일반 btoa (ASCII만 지원)
      return btoa(str);
    }
  }
  
  // Node.js 환경에서는 Buffer 사용
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf8").toString("base64");
  }
  
  throw new Error("Base64 encoding is not supported in this environment");
}

/**
 * Base64 문자열을 디코딩합니다 (브라우저 호환)
 * 
 * @param base64 - Base64 인코딩된 문자열
 * @returns 디코딩된 문자열
 */
export function decodeBase64(base64: string): string {
  // 브라우저 환경에서는 atob 사용
  if (typeof window !== "undefined" && typeof atob !== "undefined") {
    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch (e) {
      // 폴백: 일반 atob
      return atob(base64);
    }
  }
  
  // Node.js 환경에서는 Buffer 사용
  if (typeof Buffer !== "undefined") {
    return Buffer.from(base64, "base64").toString("utf8");
  }
  
  throw new Error("Base64 decoding is not supported in this environment");
}

