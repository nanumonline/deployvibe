import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";
import { encryptSecret } from "@/lib/github-secret";
import { getWorkflowTemplate } from "@/lib/templates";
import { encodeBase64 } from "@/lib/base64";
import { DeployStrategyFactory } from "@/lib/deploy-strategy";
import { getDecryptedToken } from "@/utils/integrations";

export interface CreateProjectParams {
  repo: {
    owner: string;
    name: string;
    default_branch: string;
    url: string; // e.g., https://github.com/owner/name
  };
  framework: string;
  envs?: Record<string, string>; // e.g., { VERCEL_TOKEN: "..." } - 직접 토큰 전달 시 사용
  integrationId?: string; // Integration ID - 백엔드에서 복호화
  deploy_target?: string; // e.g., "vercel"
}

export interface CreateProjectResult {
  success: boolean;
  projectId?: string;
  error?: string;
}

/**
 * 프로젝트 생성 통합 함수
 * 
 * 다음 작업을 한 번에 수행합니다:
 * 1. GitHub Repo의 Public Key 가져오기
 * 2. Secret 암호화 및 업로드 (VERCEL_TOKEN 등)
 * 3. 워크플로우 파일 생성 (.github/workflows/deploy.yml)
 * 4. Supabase DB에 프로젝트 정보 저장
 * 
 * @param params - 프로젝트 생성 파라미터
 * @returns 생성 결과
 * 
 * @example
 * ```typescript
 * const result = await createProject({
 *   repo: {
 *     owner: "username",
 *     name: "my-repo",
 *     default_branch: "main",
 *     url: "https://github.com/username/my-repo"
 *   },
 *   framework: "Next.js",
 *   envs: {
 *     VERCEL_TOKEN: "vercel-token-value"
 *   },
 *   deploy_target: "vercel"
 * });
 * 
 * if (result.success) {
 *   console.log(`Project created with ID: ${result.projectId}`);
 * }
 * ```
 */
export async function createProject(
  params: CreateProjectParams
): Promise<CreateProjectResult> {
  try {
    // 1. 세션 확인
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return {
        success: false,
        error: "Unauthorized - Please log in first",
      };
    }

    // 2. GitHub 토큰 확인
    const providerToken = session.provider_token;
    const providerRefreshToken = session.provider_refresh_token;

    if (!providerToken) {
      // 디버깅 정보 (개발 환경에서만)
      if (import.meta.env.DEV) {
        console.log("Session info:", {
          hasSession: !!session,
          provider: session.user?.app_metadata?.provider,
          providers: session.user?.app_metadata?.providers,
          hasProviderToken: !!providerToken,
          hasProviderRefreshToken: !!providerRefreshToken,
        });
      }

      // 이메일 로그인인 경우 안내
      if (session.user?.app_metadata?.provider === "email") {
        return {
          success: false,
          error: "GitHub login required. Please log out and sign in with GitHub to access repository features.",
        };
      }

      return {
        success: false,
        error: "GitHub token not found. Please log out and sign in with GitHub (not email) to continue.",
      };
    }

    // 3. Octokit 초기화
    const octokit = new Octokit({
      auth: providerToken,
    });

    // 4. DeployStrategy 가져오기 (Secret 매핑과 워크플로우 템플릿에 사용)
    // Integration ID가 있으면 나중에 provider를 확인하고 업데이트할 수 있음
    let deployTarget = params.deploy_target || "vercel";
    let strategy = DeployStrategyFactory.getStrategy(deployTarget);
    
    if (!strategy) {
      return {
        success: false,
        error: `Unsupported deploy target: ${deployTarget}. Please use one of: ${DeployStrategyFactory.getSupportedProviders().join(", ")}`,
      };
    }

    // 5. GitHub Repo의 Public Key 가져오기 (암호화용)
    let publicKey: { key_id: string; key: string } | null = null;

    if (params.envs && Object.keys(params.envs).length > 0) {
      try {
        const { data } = await octokit.actions.getRepoPublicKey({
          owner: params.repo.owner,
          repo: params.repo.name,
        });

        publicKey = {
          key_id: data.key_id,
          key: data.key,
        };
      } catch (error: any) {
        // Public Key 가져오기 실패 시 Secret 설정 건너뛰기
        console.warn("Failed to get repository public key:", error);
        // Secret 설정은 선택사항이므로 계속 진행
      }
    }

    // 6. Secret 암호화 및 업로드 (DeployStrategy 사용)
    // ============================================
    // 백엔드 복호화 로직: Integration ID가 제공되면 토큰을 복호화하여 사용
    // ============================================
    let secretsToUpload: Record<string, string> = {};
    
    if (params.integrationId) {
      // ============================================
      // Integration 정보 조회 및 토큰 복호화
      // ============================================
      
      // 1. Integration 정보 조회 (provider 확인용)
      const { data: integration, error: integrationError } = await supabase
        .from("integrations")
        .select("*")
        .eq("id", params.integrationId)
        .single();
      
      if (integrationError || !integration) {
        return {
          success: false,
          error: integrationError?.message || "Integration not found",
        };
      }
      
      // 2. Integration의 provider와 deploy_target 일치 여부 확인 및 업데이트
      if (integration.provider !== deployTarget) {
        console.warn(
          `Integration provider (${integration.provider}) does not match deploy_target (${deployTarget}). Using integration provider.`
        );
        // deployTarget과 strategy를 integration.provider로 업데이트
        deployTarget = integration.provider;
        strategy = DeployStrategyFactory.getStrategy(deployTarget);
      }
      
      // 3. Integration에서 토큰 복호화 (백엔드에서 처리)
      // 암호화된 토큰(encrypted_token) -> 평문 토큰으로 복호화
      const tokenResult = await getDecryptedToken(params.integrationId);
      if (tokenResult.error || !tokenResult.token) {
        return {
          success: false,
          error: tokenResult.error || "Failed to retrieve token from integration",
        };
      }
      
      // 4. DeployStrategy를 사용하여 Provider별 Secret 이름 결정
      // Vercel -> VERCEL_TOKEN, Netlify -> NETLIFY_AUTH_TOKEN 등
      const secretMapping = strategy.getSecretMapping();
      const primarySecretName = Object.keys(secretMapping)[0] || "TOKEN";
      
      secretsToUpload[primarySecretName] = tokenResult.token;
      
      console.log(`✅ Token decrypted from integration: ${integration.alias} (${integration.provider})`);
    } else if (params.envs) {
      // ============================================
      // 직접 envs를 제공한 경우 (수동 토큰 입력)
      // ============================================
      secretsToUpload = params.envs;
    }
    
    if (publicKey && Object.keys(secretsToUpload).length > 0) {
      if (!strategy) {
        console.error("Strategy is not defined! deployTarget:", deployTarget);
        throw new Error(`Strategy is not defined for deploy target: ${deployTarget}`);
      }
      const secretMapping = strategy.getSecretMapping();
      
      for (const [envName, envValue] of Object.entries(secretsToUpload)) {
        try {
          // 토큰 유효성 검사 (빈 값 체크)
          if (!envValue || !envValue.trim()) {
            console.warn(`Environment variable ${envName} is empty, skipping...`);
            continue;
          }

          // DeployStrategy의 Secret 매핑을 사용하여 GitHub Secret 이름 결정
          // envName이 매핑에 있으면 매핑된 이름 사용, 없으면 원래 이름 사용
          const secretName = secretMapping[envName] || envName;

          const encryptedValue = await encryptSecret(publicKey.key, envValue);

          await octokit.actions.createOrUpdateRepoSecret({
            owner: params.repo.owner,
            repo: params.repo.name,
            secret_name: secretName,
            encrypted_value: encryptedValue,
            key_id: publicKey.key_id,
          });

          console.log(`✅ Secret ${secretName} has been set successfully.`);
        } catch (error: any) {
          // 보안: 토큰 값은 로그에 기록하지 않음
          console.error(`Failed to set secret for ${envName}:`, {
            message: error.message,
            status: error.status,
            response: error.response?.data,
            // secretValue는 절대 로깅하지 않음
          });
          
          // 암호화 오류인 경우 더 명확한 메시지
          if (error.message?.includes("encrypt") || error.message?.includes("sodium")) {
            throw new Error(`Failed to encrypt secret for ${envName}. Please check your token format.`);
          }
          
          // Secret 설정 실패는 경고만 하고 계속 진행
          // (워크플로우 생성과 DB 저장은 계속 진행)
        }
      }
    }

    // 6. 워크플로우 파일 생성
    let workflowSha: string | undefined;
    let defaultBranch = params.repo.default_branch || "main";
    let workflowCreated = false; // 워크플로우 파일 생성 성공 여부 추적

    try {
      // 기본 브랜치 확인 (리포지토리 정보에서 가져오기)
      let repoInfo: any = null;
      try {
        const { data } = await octokit.repos.get({
          owner: params.repo.owner,
          repo: params.repo.name,
        });
        repoInfo = data;
        defaultBranch = data.default_branch || defaultBranch;
        
        // 리포지토리 커밋 확인 및 자동 초기 커밋 생성
        let isEmpty = false;
        try {
          const { data: commits } = await octokit.repos.listCommits({
            owner: params.repo.owner,
            repo: params.repo.name,
            per_page: 1,
          });
          
          if (commits.length === 0) {
            isEmpty = true;
            console.log("Repository is empty, attempting to create initial commit...");
            
            // 자동으로 초기 커밋 생성 시도
            try {
              // README.md 파일을 생성하여 초기 커밋 생성
              // 주의: 비어있는 리포지토리에서는 createOrUpdateFileContents가 작동하지 않을 수 있음
              // 하지만 일부 경우에는 작동할 수 있으므로 시도
              const readmeContent = `# ${params.repo.name}\n\nThis repository is managed by DeployVibe.`;
              
              await octokit.repos.createOrUpdateFileContents({
                owner: params.repo.owner,
                repo: params.repo.name,
                path: "README.md",
                message: "chore: initial commit by DeployVibe",
                content: encodeBase64(readmeContent),
                branch: defaultBranch,
              });
              
              console.log("✅ Initial commit created successfully!");
              
              // 초기 커밋 생성 후 잠시 대기 (GitHub가 브랜치를 생성하는 시간)
              await new Promise(resolve => setTimeout(resolve, 1000));
              
            } catch (initialCommitError: any) {
              // 초기 커밋 생성 실패 - 사용자에게 안내
              console.warn("Failed to create initial commit automatically:", initialCommitError);
              
              throw new Error(
                `Repository is empty (no commits yet).\n\n` +
                `**We tried to create an initial commit automatically, but it failed.**\n\n` +
                `**Please create an initial commit manually:**\n\n` +
                `1. Go to: https://github.com/${params.repo.owner}/${params.repo.name}\n` +
                `2. Click "Add file" → "Create new file"\n` +
                `3. File name: \`README.md\`\n` +
                `4. Content: \`# ${params.repo.name}\`\n` +
                `5. Scroll down and click "Commit new file"\n` +
                `6. Come back here and try deploying again\n\n` +
                `**Or use Git (if you have Git installed):**\n` +
                `\`\`\`bash\n` +
                `git clone https://github.com/${params.repo.owner}/${params.repo.name}.git\n` +
                `cd ${params.repo.name}\n` +
                `echo "# ${params.repo.name}" > README.md\n` +
                `git add README.md\n` +
                `git commit -m "Initial commit"\n` +
                `git push -u origin ${defaultBranch}\n` +
                `\`\`\``
              );
            }
          }
        } catch (commitError: any) {
          if (commitError.message?.includes("empty") || commitError.message?.includes("initial commit")) {
            throw commitError;
          }
          // 커밋 조회 실패는 무시하고 계속 진행 (권한 문제일 수 있음)
          console.warn("Could not check commits, proceeding anyway:", commitError.message);
        }
        
        // 리포지토리가 비어있는지 확인 (추가 체크)
        if (data.size === 0 && !data.default_branch) {
          throw new Error(
            `Repository appears to be empty (no default branch).\n\n` +
            `Please create an initial commit first. See instructions above.`
          );
        }
      } catch (e: any) {
        if (e.message?.includes("empty") || e.message?.includes("no commits")) {
          throw e;
        }
        console.warn("Failed to get repository info, using provided branch:", e);
        if (e.status === 404) {
          throw new Error(
            `Repository not found: ${params.repo.owner}/${params.repo.name}\n` +
            `Please check if the repository exists and you have access to it.`
          );
        }
      }
      
      // 브랜치 존재 확인 및 리포지토리 상태 확인
      let branchExists = false;
      try {
        await octokit.repos.getBranch({
          owner: params.repo.owner,
          repo: params.repo.name,
          branch: defaultBranch,
        });
        branchExists = true;
      } catch (e: any) {
        if (e.status === 404) {
          // 브랜치가 없으면 리포지토리가 비어있을 가능성이 높음
          // 리포지토리 커밋 확인
          try {
            const { data: commits } = await octokit.repos.listCommits({
              owner: params.repo.owner,
              repo: params.repo.name,
              per_page: 1,
            });
            
            if (commits.length === 0) {
              throw new Error(
                `Repository is empty (no commits yet).\n\n` +
                `GitHub requires at least one commit before creating files via API.\n\n` +
                `**Quick Fix:**\n` +
                `1. Go to: https://github.com/${params.repo.owner}/${params.repo.name}\n` +
                `2. Click "Add file" > "Create new file"\n` +
                `3. Name it "README.md" and add: "# ${params.repo.name}"\n` +
                `4. Click "Commit new file" at the bottom\n` +
                `5. Then try deploying again\n\n` +
                `**Or use Git commands:**\n` +
                `\`\`\`bash\n` +
                `git clone https://github.com/${params.repo.owner}/${params.repo.name}.git\n` +
                `cd ${params.repo.name}\n` +
                `echo "# ${params.repo.name}" > README.md\n` +
                `git add README.md\n` +
                `git commit -m "Initial commit"\n` +
                `git push -u origin main\n` +
                `\`\`\``
              );
            }
          } catch (commitError: any) {
            if (commitError.message?.includes("empty")) {
              throw commitError;
            }
            // 커밋 조회 실패는 무시하고 계속 진행
          }
          
          throw new Error(
            `Branch "${defaultBranch}" does not exist in this repository.\n\n` +
            `Possible reasons:\n` +
            `1. Repository is empty (no commits yet) - Most likely\n` +
            `2. Default branch name is different\n\n` +
            `**Solution:**\n` +
            `1. Create an initial commit first (see instructions above)\n` +
            `2. Or check the actual branch name at: https://github.com/${params.repo.owner}/${params.repo.name}/branches`
          );
        }
      }
      
      // 리포지토리가 비어있는지 추가 확인 (커밋 수 확인)
      if (!branchExists) {
        try {
          const { data: commits } = await octokit.repos.listCommits({
            owner: params.repo.owner,
            repo: params.repo.name,
            per_page: 1,
          });
          
          if (commits.length === 0) {
            throw new Error(
              `Repository is empty (no commits yet).\n\n` +
              `Please create an initial commit first:\n` +
              `1. Visit: https://github.com/${params.repo.owner}/${params.repo.name}\n` +
              `2. Create a README.md file\n` +
              `3. Make your first commit\n` +
              `4. Then try deploying again`
            );
          }
        } catch (e: any) {
          if (e.message?.includes("empty")) {
            throw e;
          }
        }
      }

      // 리포지토리 권한 확인 (쓰기 권한이 있는지)
      // 주의: 리포지토리 소유자는 항상 권한이 있으므로, permissions 객체가 없어도 진행
      try {
        // 현재 사용자 정보 가져오기
        const { data: currentUser } = await octokit.users.getAuthenticated();
        const currentUsername = currentUser.login;
        
        // 리포지토리 소유자 확인
        const isOwner = repoInfo.owner.login === currentUsername || 
                       repoInfo.owner.login.toLowerCase() === currentUsername.toLowerCase();
        
        // 소유자가 아닌 경우에만 권한 확인
        if (!isOwner && repoInfo.permissions && !repoInfo.permissions.push) {
          throw new Error(
            `You don't have write access to this repository.\n` +
            `Please ensure you have push/write permissions for: ${params.repo.owner}/${params.repo.name}\n` +
            `You can check permissions at: https://github.com/${params.repo.owner}/${params.repo.name}/settings/access`
          );
        }
        
        // 소유자인 경우 로그만 남기고 계속 진행
        if (isOwner) {
          console.log(`Repository owner detected: ${currentUsername}, proceeding with file creation...`);
        }
      } catch (e: any) {
        // 권한 확인 실패는 무시 (일부 경우 권한 정보가 없을 수 있음)
        // 하지만 명시적인 권한 오류는 재발생
        if (e.message?.includes("write access")) {
          throw e;
        }
        // 사용자 정보 가져오기 실패는 무시 (권한 체크는 계속 진행)
        console.warn("Could not verify repository ownership, proceeding anyway:", e.message);
      }

      // 6. 워크플로우 템플릿 결정 및 파일 생성
      // Provider 정보를 넘겨서 템플릿을 선택 (vercel vs netlify)
      // Integration이 있으면 그 provider를 사용, 없으면 deployTarget 사용
      const content = strategy.getWorkflowTemplate(params.framework);
      const workflowPath = ".github/workflows/deploy.yml";

      // 1. 파일 존재 여부 확인 (SHA 확보용)
      try {
        const { data: existingFile } = await octokit.repos.getContent({
          owner: params.repo.owner,
          repo: params.repo.name,
          path: workflowPath,
          ref: defaultBranch,
        });

        // 파일이 이미 존재하면 SHA 저장 (덮어쓰기 위해)
        if (existingFile && !Array.isArray(existingFile) && existingFile.sha) {
          workflowSha = existingFile.sha;
          console.log("ℹ️ Existing workflow file found. It will be updated.");
        }
      } catch (error: any) {
        // 404는 파일이 없다는 뜻이므로 에러가 아님 -> 무시하고 진행
        if (error.status === 404) {
          // 404는 정상 - 워크플로우 파일이 아직 없음 (새로 생성해야 함)
          console.log("ℹ️ No existing workflow file found. This is normal - creating a new one.");
          // workflowSha는 undefined로 유지 (새 파일 생성)
        } else {
          // 404 이외의 에러(권한 문제 등)는 진짜 에러임
          console.error("❌ Error checking file existence:", {
            status: error.status,
            message: error.message,
          });
          throw error;
        }
      }

      // 2. 파일 생성 또는 업데이트 (PUT)
      // 주의: GitHub API는 리포지토리에 최소한 하나의 커밋이 있어야 파일을 생성할 수 있음
      try {
        const createResult = await octokit.repos.createOrUpdateFileContents({
          owner: params.repo.owner,
          repo: params.repo.name,
          path: workflowPath,
          message: "ci: setup DeployVibe automation pipeline 🚀",
          content: encodeBase64(content), // 브라우저 환경 호환 Base64 인코딩
          branch: defaultBranch,
          ...(workflowSha && { sha: workflowSha }), // sha가 있으면 업데이트, 없으면 신규 생성
        });

        // 파일 생성 성공 확인
        if (createResult.data.commit) {
          workflowCreated = true;
          console.log(`✅ Workflow file created/updated successfully: ${workflowPath}`);
          
          // 실제로 파일이 생성되었는지 확인 (2초 후)
          await new Promise(resolve => setTimeout(resolve, 2000));
          try {
            const { data: verifyFile } = await octokit.repos.getContent({
              owner: params.repo.owner,
              repo: params.repo.name,
              path: workflowPath,
              ref: defaultBranch,
            });
            
            if (!Array.isArray(verifyFile)) {
              console.log(`✅ Verified: Workflow file exists at ${workflowPath}`);
            }
          } catch (verifyError: any) {
            console.warn("⚠️ Could not verify workflow file creation:", verifyError.message);
            // 검증 실패는 경고만 하고 계속 진행
          }
          
          // ✨ 중요: 성공했으면 여기서 함수가 계속 진행 (에러 처리 블록으로 가지 않음)
        } else {
          // commit이 없으면 실패로 간주
          workflowCreated = false;
          throw new Error("Workflow file creation returned no commit data");
        }
      } catch (createError: any) {
        workflowCreated = false;
        console.error(`❌ Failed to create workflow file: ${createError.message}`, {
          status: createError.status,
          response: createError.response?.data,
        });
        
        // 404 에러가 발생하면 리포지토리가 비어있을 가능성이 높음
        if (createError.status === 404) {
          // 최종 확인: 리포지토리 커밋 확인
          try {
            const { data: commits } = await octokit.repos.listCommits({
              owner: params.repo.owner,
              repo: params.repo.name,
              per_page: 1,
            });
            
            if (commits.length === 0) {
              throw new Error(
                `Cannot create workflow file: Repository is empty.\n\n` +
                `**GitHub requires at least one commit before creating files via API.**\n\n` +
                `**Quick Fix (5 minutes):**\n\n` +
                `1. Go to: https://github.com/${params.repo.owner}/${params.repo.name}\n` +
                `2. Click "Add file" → "Create new file"\n` +
                `3. File name: \`README.md\`\n` +
                `4. Content: \`# ${params.repo.name}\`\n` +
                `5. Scroll down and click "Commit new file"\n` +
                `6. Come back here and try deploying again\n\n` +
                `**Or use Git (if you have Git installed):**\n` +
                `\`\`\`bash\n` +
                `git clone https://github.com/${params.repo.owner}/${params.repo.name}.git\n` +
                `cd ${params.repo.name}\n` +
                `echo "# ${params.repo.name}" > README.md\n` +
                `git add README.md\n` +
                `git commit -m "Initial commit"\n` +
                `git push -u origin ${defaultBranch}\n` +
                `\`\`\``
              );
            }
          } catch (commitCheckError: any) {
            if (commitCheckError.message?.includes("empty")) {
              throw commitCheckError;
            }
            // 커밋 확인 실패는 원래 에러를 던짐
          }
          
          // 커밋이 있는데도 404면 다른 문제
          throw createError;
        }
        throw createError;
      }
    } catch (error: any) {
      // 내부 try-catch에서 발생한 에러는 이미 처리되었으므로
      // workflowCreated가 true인 경우 에러를 던지지 않음
      if (workflowCreated) {
        // 파일 생성이 성공했으므로 에러를 무시하고 계속 진행
        console.log("✅ Workflow file was created successfully, ignoring subsequent errors");
        // 에러를 던지지 않고 계속 진행
      } else {
        console.error("Failed to create workflow file:", {
          status: error.status,
          message: error.message,
          response: error.response?.data,
          owner: params.repo.owner,
          repo: params.repo.name,
          branch: defaultBranch,
        });

        // 이미 명확한 에러 메시지가 있으면 그대로 사용
        if (error.message && (error.message.includes("write access") || error.message.includes("not found"))) {
          throw error;
        }

        // 더 구체적인 에러 메시지
        if (error.status === 404) {
        // 404는 리포지토리 접근 권한 문제일 수 있음
        throw new Error(
          `Cannot create workflow file. Possible reasons:\n\n` +
          `1. **No write access**: You don't have write/push permissions for this repository\n` +
          `   → Check: https://github.com/${params.repo.owner}/${params.repo.name}/settings/access\n\n` +
          `2. **Repository not found**: The repository may not exist or you don't have access\n` +
          `   → Repository: ${params.repo.owner}/${params.repo.name}\n\n` +
          `3. **Branch issue**: The default branch "${defaultBranch}" may not exist\n` +
          `   → Check: https://github.com/${params.repo.owner}/${params.repo.name}/branches\n\n` +
          `**Solution**: Ask the repository owner to grant you write access, or fork the repository.`
        );
        }

        if (error.status === 403) {
        throw new Error(
          `Access denied (403). Please check:\n\n` +
          `1. **Repository permissions**: You need write/push access\n` +
          `   → Settings: https://github.com/${params.repo.owner}/${params.repo.name}/settings/access\n\n` +
          `2. **GitHub token scope**: Ensure your GitHub token has 'repo' scope\n` +
          `   → Check: https://github.com/settings/applications\n\n` +
          `3. **Repository status**: Repository may be archived or restricted`
        );
        }

        if (error.status === 422) {
        throw new Error(
          `Invalid request (422). Please check:\n\n` +
          `1. **Branch name**: Is "${defaultBranch}" the correct default branch?\n` +
          `   → Check: https://github.com/${params.repo.owner}/${params.repo.name}/branches\n\n` +
          `2. **File path**: .github/workflows/deploy.yml\n\n` +
          `3. **Content encoding**: File content encoding issue`
        );
        }

        // 워크플로우 생성 실패는 에러로 처리 (중요한 단계)
        // workflowCreated가 false인 경우에만 에러 발생
        // (이미 성공한 경우는 여기서 에러를 던지지 않음)
        if (!workflowCreated && error.status !== 404) {
          throw new Error(
            `Failed to create workflow file: ${error.message || "Unknown error"}\n` +
            `Repository: ${params.repo.owner}/${params.repo.name}\n` +
            `Branch: ${defaultBranch}\n\n` +
            `Please check your repository permissions and try again.`
          );
        }
      }
    }
    
    // 워크플로우 파일 생성 확인 (성공한 경우 로그 출력)
    if (workflowCreated) {
      console.log(`✅ Workflow file successfully created and verified for ${params.repo.owner}/${params.repo.name}`);
    } else {
      console.warn("⚠️ Workflow file creation may have failed. Please check the repository.");
      // 경고만 하고 계속 진행 (DB 저장은 시도)
    }

    // 7. Supabase DB에 프로젝트 정보 저장
    // 주의: projects 테이블이 없으면 에러가 발생합니다.
    // Supabase SQL Editor에서 supabase_migrations.sql 파일을 실행하여 테이블을 생성하세요.
    let project: any = null;
    try {
      const { data, error: dbError } = await supabase
        .from("projects")
        .insert({
          user_id: session.user.id,
          name: params.repo.name,
          repo_url: params.repo.url,
          repo_owner: params.repo.owner,
          repo_name: params.repo.name,
          framework: params.framework,
          deploy_target: deployTarget, // Integration provider 또는 params.deploy_target 사용
          default_branch: params.repo.default_branch || defaultBranch,
          // 배포 URL 추정 (DeployStrategy 사용)
          deployment_url: strategy.estimateDeploymentUrl(params.repo.name, params.repo.name),
          status: "pending", // 초기 상태
        })
        .select()
        .single();

      if (dbError) {
        console.error("Database error:", dbError);
        
        // 테이블이 없는 경우 명확한 안내
        if (dbError.message?.includes("Could not find the table") || dbError.code === "PGRST205") {
          throw new Error(
            `Database table 'projects' not found.\n\n` +
            `**Please create the table first:**\n\n` +
            `1. Go to Supabase Dashboard: https://supabase.com/dashboard\n` +
            `2. Select your project\n` +
            `3. Go to SQL Editor\n` +
            `4. Run the SQL from: supabase_migrations.sql file\n\n` +
            `Or use Supabase CLI:\n` +
            `\`\`\`bash\n` +
            `supabase db push\n` +
            `\`\`\``
          );
        }
        
        throw new Error(`Failed to save project to database: ${dbError.message}`);
      }
      
      project = data;
    } catch (dbError: any) {
      // DB 저장 실패는 경고만 하고 계속 진행 (워크플로우는 이미 생성됨)
      console.error("Failed to save project to database:", dbError);
      
      // 테이블이 없는 경우는 명확한 에러
      if (dbError.message?.includes("Could not find the table") || dbError.message?.includes("table 'public.projects'")) {
        throw dbError;
      }
      
      // 다른 DB 에러는 경고만 하고 계속 진행
      console.warn("Project saved to GitHub but not to database. Please check Supabase configuration.");
    }

    return {
      success: true,
      projectId: project.id,
    };
  } catch (error: any) {
    console.error("Project Creation Error:", error);

    // 에러 타입별 메시지 처리
    if (error.status === 404) {
      return {
        success: false,
        error: "Repository not found or access denied",
      };
    }

    if (error.status === 403) {
      return {
        success: false,
        error: "Access denied. Please check repository permissions.",
      };
    }

    return {
      success: false,
      error: error.message || "Failed to create project",
    };
  }
}

/**
 * 리포지토리 URL과 분석 결과를 받아 프로젝트를 생성하는 편의 함수입니다.
 * 
 * @param repoUrl - GitHub repository URL
 * @param analysisResult - 리포지토리 분석 결과
 * @param envs - 환경 변수 (선택사항, 수동 토큰 입력 시 사용)
 * @param deployTarget - 배포 대상 (기본값: "vercel")
 * @param integrationId - Integration ID (선택사항, Integration 선택 시 사용)
 * @returns 생성 결과
 */
export async function createProjectFromAnalysis(
  repoUrl: string,
  analysisResult: {
    repo: {
      full_name: string;
      default_branch: string;
    };
    analysis: {
      framework: string;
    };
  },
  envs?: Record<string, string>,
  deployTarget: string = "vercel",
  integrationId?: string
): Promise<CreateProjectResult> {
  // URL에서 owner와 name 추출
  const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?\/?$/);
  
  if (!match) {
    return {
      success: false,
      error: "Invalid GitHub URL format",
    };
  }

  const [, owner, name] = match;

  return createProject({
    repo: {
      owner,
      name,
      default_branch: analysisResult.repo.default_branch || "main",
      url: repoUrl,
    },
    framework: analysisResult.analysis.framework,
    envs,
    integrationId,
    deploy_target: deployTarget,
  });
}

