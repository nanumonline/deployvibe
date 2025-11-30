import sodium from "libsodium-wrappers";

/**
 * GitHub Secret 암호화 유틸리티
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
 * 
 * @example
 * ```typescript
 * const publicKey = "base64-encoded-public-key-from-github";
 * const secretValue = "my-secret-value";
 * 
 * const encrypted = await encryptSecret(publicKey, secretValue);
 * // GitHub API에 이 encrypted 값을 전달하면 Secret이 설정됩니다.
 * ```
 * 
 * @throws {Error} LibSodium 초기화 실패 또는 암호화 오류 시
 */
export async function encryptSecret(key: string, value: string): Promise<string> {
  try {
    // LibSodium 초기화 (비동기)
    await sodium.ready;

    // Base64로 인코딩된 Public Key를 Uint8Array로 변환
    const binkey = sodium.from_base64(key, sodium.base64_variants.ORIGINAL);

    // 평문 텍스트를 Uint8Array로 변환
    const binsec = sodium.from_string(value);

    // LibSodium의 crypto_box_seal을 사용하여 암호화
    // crypto_box_seal은 수신자의 공개키만으로 암호화할 수 있는 방식입니다.
    const encBytes = sodium.crypto_box_seal(binsec, binkey);

    // 암호화된 바이트를 Base64 문자열로 변환
    return sodium.to_base64(encBytes, sodium.base64_variants.ORIGINAL);
  } catch (error: any) {
    throw new Error(`Failed to encrypt secret: ${error.message || "Unknown error"}`);
  }
}

/**
 * 여러 Secret 값을 한 번에 암호화합니다.
 * 
 * @param publicKey - GitHub Public Key (Base64 인코딩된 문자열)
 * @param secrets - 암호화할 Secret 객체 (key-value 쌍)
 * @returns 암호화된 Secret 객체
 * 
 * @example
 * ```typescript
 * const publicKey = "base64-encoded-public-key";
 * const secrets = {
 *   VERCEL_TOKEN: "vercel-token-value",
 *   API_KEY: "api-key-value"
 * };
 * 
 * const encrypted = await encryptSecrets(publicKey, secrets);
 * // { VERCEL_TOKEN: "encrypted-value-1", API_KEY: "encrypted-value-2" }
 * ```
 */
export async function encryptSecrets(
  publicKey: string,
  secrets: Record<string, string>
): Promise<Record<string, string>> {
  const encrypted: Record<string, string> = {};

  for (const [key, value] of Object.entries(secrets)) {
    encrypted[key] = await encryptSecret(publicKey, value);
  }

  return encrypted;
}

/**
 * GitHub 리포지토리의 Public Key를 가져옵니다.
 * (이 함수는 GitHub API와 함께 사용됩니다)
 * 
 * @param octokit - Octokit 인스턴스
 * @param owner - 리포지토리 소유자
 * @param repo - 리포지토리 이름
 * @returns Public Key 정보 (key_id, key)
 * 
 * @example
 * ```typescript
 * import { Octokit } from "@octokit/rest";
 * 
 * const octokit = new Octokit({ auth: token });
 * const publicKey = await getRepositoryPublicKey(octokit, "owner", "repo");
 * 
 * const encrypted = await encryptSecret(publicKey.key, "my-secret");
 * ```
 */
export async function getRepositoryPublicKey(
  octokit: any,
  owner: string,
  repo: string
): Promise<{ key_id: string; key: string }> {
  try {
    const { data } = await octokit.actions.getRepoPublicKey({
      owner,
      repo,
    });

    return {
      key_id: data.key_id,
      key: data.key,
    };
  } catch (error: any) {
    throw new Error(
      `Failed to get repository public key: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * GitHub Secret을 생성하거나 업데이트합니다.
 * 
 * @param octokit - Octokit 인스턴스
 * @param owner - 리포지토리 소유자
 * @param repo - 리포지토리 이름
 * @param secretName - Secret 이름
 * @param encryptedValue - 암호화된 Secret 값
 * @param keyId - Public Key ID
 * 
 * @example
 * ```typescript
 * const publicKey = await getRepositoryPublicKey(octokit, owner, repo);
 * const encrypted = await encryptSecret(publicKey.key, "my-secret-value");
 * 
 * await createOrUpdateSecret(
 *   octokit,
 *   owner,
 *   repo,
 *   "MY_SECRET",
 *   encrypted,
 *   publicKey.key_id
 * );
 * ```
 */
export async function createOrUpdateSecret(
  octokit: any,
  owner: string,
  repo: string,
  secretName: string,
  encryptedValue: string,
  keyId: string
): Promise<void> {
  try {
    await octokit.actions.createOrUpdateRepoSecret({
      owner,
      repo,
      secret_name: secretName,
      encrypted_value: encryptedValue,
      key_id: keyId,
    });
  } catch (error: any) {
    throw new Error(
      `Failed to create or update secret: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * GitHub Secret을 생성하는 전체 프로세스를 한 번에 처리합니다.
 * 
 * @param octokit - Octokit 인스턴스
 * @param owner - 리포지토리 소유자
 * @param repo - 리포지토리 이름
 * @param secrets - Secret 객체 (key-value 쌍)
 * 
 * @example
 * ```typescript
 * const secrets = {
 *   VERCEL_TOKEN: "vercel-token-value",
 *   API_KEY: "api-key-value"
 * };
 * 
 * await setupSecrets(octokit, "owner", "repo", secrets);
 * ```
 */
export async function setupSecrets(
  octokit: any,
  owner: string,
  repo: string,
  secrets: Record<string, string>
): Promise<void> {
  // 1. Public Key 가져오기
  const publicKey = await getRepositoryPublicKey(octokit, owner, repo);

  // 2. 모든 Secret 암호화
  const encryptedSecrets = await encryptSecrets(publicKey.key, secrets);

  // 3. 각 Secret 생성/업데이트
  for (const [secretName, encryptedValue] of Object.entries(encryptedSecrets)) {
    await createOrUpdateSecret(
      octokit,
      owner,
      repo,
      secretName,
      encryptedValue,
      publicKey.key_id
    );
  }
}

