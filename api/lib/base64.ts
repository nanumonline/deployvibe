/**
 * Base64 인코딩 유틸리티 (Node.js 환경)
 * 
 * 서버 사이드에서는 Buffer를 사용합니다.
 */

/**
 * 문자열을 Base64로 인코딩합니다
 * 
 * @param str - 인코딩할 문자열
 * @returns Base64 인코딩된 문자열
 */
export function encodeBase64(str: string): string {
  return Buffer.from(str, "utf8").toString("base64");
}

/**
 * Base64 문자열을 디코딩합니다
 * 
 * @param base64 - Base64 인코딩된 문자열
 * @returns 디코딩된 문자열
 */
export function decodeBase64(base64: string): string {
  return Buffer.from(base64, "base64").toString("utf8");
}

