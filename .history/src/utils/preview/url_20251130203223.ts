/**
 * 프리뷰 URL 생성 유틸리티
 * 사용자별 고유한 프리뷰 URL을 생성합니다.
 */

/**
 * UUID를 URL-safe한 형태로 변환합니다.
 */
export function generateUserIdSlug(uuid: string): string {
  const cleaned = uuid.replace(/-/g, '').toLowerCase();
  return cleaned.substring(0, 8);
}

/**
 * 프로젝트 이름을 URL-safe한 형태로 변환합니다.
 */
export function generateProjectSlug(projectName: string): string {
  return projectName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * 프리뷰 URL을 생성합니다.
 * 형식: https://{userId}.nanum.online/{project-name}
 */
export function generatePreviewUrl(
  userId: string,
  projectName: string,
  baseDomain: string = "nanum.online"
): string {
  const userIdSlug = generateUserIdSlug(userId);
  const projectSlug = generateProjectSlug(projectName);
  return `https://${userIdSlug}.${baseDomain}/${projectSlug}`;
}

