import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { createSupabaseServerClient, getSupabaseSession } from "@/utils/supabase";
import { decryptToken } from "@/lib/integration-crypto";
import { encryptSecret } from "@/lib/github-secret";
import { DeployStrategyFactory } from "@/lib/deploy-strategy";
import { encodeBase64 } from "@/lib/base64";

/**
 * 프로젝트 생성 API
 * POST /api/project/create
 * 
 * GitHub Actions 워크플로우 설정 및 프로젝트 생성
 */
export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const authHeader = request.headers.get("authorization");
    const { session, user } = await getSupabaseSession(authHeader);

    if (!session || !user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Please log in first" },
        { status: 401 }
      );
    }

    // 2. 요청 본문 파싱
    const body = await request.json();
    const {
      repo,
      framework,
      integrationId,
      deployTarget = "vercel",
      githubToken,
      envs, // 수동 토큰 입력 시 사용
    } = body;

    if (!repo || !framework) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: repo, framework" },
        { status: 400 }
      );
    }

    // 3. GitHub 토큰 확인 (GitHub Actions에 접근하기 위해 필요)
    if (!githubToken) {
      return NextResponse.json(
        {
          success: false,
          error: "GitHub token not found. Please provide githubToken in request body.",
        },
        { status: 400 }
      );
    }

    // 4. Supabase 클라이언트 초기화
    const supabase = createSupabaseServerClient();

    // 5. Octokit 초기화
    const octokit = new Octokit({
      auth: githubToken,
    });

    // 6. DeployStrategy 가져오기
    let finalDeployTarget = deployTarget;
    let strategy = DeployStrategyFactory.getStrategy(finalDeployTarget);

    if (!strategy) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported deploy target: ${finalDeployTarget}`,
        },
        { status: 400 }
      );
    }

    // 7. Integration 처리 (integrationId가 있는 경우)
    let secretsToUpload: Record<string, string> = {};

    if (integrationId) {
      // Integration 정보 조회
      const { data: integration, error: integrationError } = await supabase
        .from("integrations")
        .select("*")
        .eq("id", integrationId)
        .eq("user_id", user.id)
        .single();

      if (integrationError || !integration) {
        return NextResponse.json(
          {
            success: false,
            error: integrationError?.message || "Integration not found",
          },
          { status: 404 }
        );
      }

      // Integration provider로 deployTarget 업데이트
      if (integration.provider !== finalDeployTarget) {
        finalDeployTarget = integration.provider;
        strategy = DeployStrategyFactory.getStrategy(finalDeployTarget);
      }

      // 토큰 복호화 (서버 사이드)
      try {
        const decryptedToken = await decryptToken(
          integration.encrypted_token,
          user.id
        );

        // DeployStrategy를 사용하여 Provider별 Secret 이름 결정
        const secretMapping = strategy.getSecretMapping();
        const primarySecretName = Object.keys(secretMapping)[0] || "TOKEN";

        secretsToUpload[primarySecretName] = decryptedToken;
      } catch (decryptError: any) {
        return NextResponse.json(
          {
            success: false,
            error: `Failed to decrypt token: ${decryptError.message}`,
          },
          { status: 500 }
        );
      }
    } else if (envs && Object.keys(envs).length > 0) {
      // 수동 토큰 입력 시
      secretsToUpload = envs;
    }

    // 8. GitHub Public Key 가져오기
    let publicKey: { key_id: string; key: string } | null = null;

    try {
      const { data } = await octokit.actions.getRepoPublicKey({
        owner: repo.owner,
        repo: repo.name,
      });
      publicKey = {
        key_id: data.key_id,
        key: data.key,
      };
    } catch (error: any) {
      console.warn("Failed to get repository public key:", error);
    }

    // 9. GitHub Secrets 업로드
    if (publicKey && Object.keys(secretsToUpload).length > 0) {
      const secretMapping = strategy.getSecretMapping();

      for (const [envName, envValue] of Object.entries(secretsToUpload)) {
        if (!envValue || !envValue.trim()) {
          console.warn(`Environment variable ${envName} is empty, skipping...`);
          continue;
        }

        try {
          const secretName = secretMapping[envName] || envName;
          const encryptedValue = await encryptSecret(publicKey.key, envValue);

          await octokit.actions.createOrUpdateRepoSecret({
            owner: repo.owner,
            repo: repo.name,
            secret_name: secretName,
            encrypted_value: encryptedValue,
            key_id: publicKey.key_id,
          });

          console.log(`✅ Secret ${secretName} has been set successfully.`);
        } catch (error: any) {
          console.error(`Failed to set secret for ${envName}:`, error.message);
          // Secret 설정 실패는 경고만 하고 계속 진행
        }
      }
    }

    // 10. 워크플로우 파일 생성
    const defaultBranch = repo.default_branch || "main";
    const workflowContent = strategy.getWorkflowTemplate(framework);
    const workflowPath = ".github/workflows/deploy.yml";
    let workflowSha: string | undefined;
    let workflowCreated = false;

    try {
      // 리포지토리 정보 확인
      const { data: repoInfo } = await octokit.repos.get({
        owner: repo.owner,
        repo: repo.name,
      });

      // 기본 브랜치 확인
      const actualDefaultBranch = repoInfo.default_branch || defaultBranch;

      // 브랜치 존재 확인
      try {
        await octokit.repos.getBranch({
          owner: repo.owner,
          repo: repo.name,
          branch: actualDefaultBranch,
        });
      } catch (error: any) {
        if (error.status === 404) {
          return NextResponse.json(
            {
              success: false,
              error: `Branch "${actualDefaultBranch}" does not exist. Please create an initial commit first.`,
            },
            { status: 400 }
          );
        }
        throw error;
      }

      // 파일 존재 여부 확인
      try {
        const { data: existingFile } = await octokit.repos.getContent({
          owner: repo.owner,
          repo: repo.name,
          path: workflowPath,
          ref: actualDefaultBranch,
        });
        if (existingFile && !Array.isArray(existingFile) && existingFile.sha) {
          workflowSha = existingFile.sha;
        }
      } catch (error: any) {
        if (error.status !== 404) {
          throw error;
        }
      }

      // 워크플로우 파일 생성/업데이트
      const contentBuffer = Buffer.from(workflowContent).toString("base64");

      await octokit.repos.createOrUpdateFileContents({
        owner: repo.owner,
        repo: repo.name,
        path: workflowPath,
        message: "ci: setup DeployVibe automation pipeline 🚀",
        content: contentBuffer,
        branch: actualDefaultBranch,
        ...(workflowSha && { sha: workflowSha }),
      });

      workflowCreated = true;
      console.log(`✅ Workflow file created/updated: ${workflowPath}`);
    } catch (error: any) {
      console.error("Failed to create workflow file:", error);
      
      if (error.status === 404) {
        return NextResponse.json(
          {
            success: false,
            error: `Repository not found or no write access: ${repo.owner}/${repo.name}`,
          },
          { status: 404 }
        );
      }

      if (error.status === 403) {
        return NextResponse.json(
          {
            success: false,
            error: `Access denied. Please check repository permissions for ${repo.owner}/${repo.name}`,
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: `Failed to create workflow file: ${error.message}`,
        },
        { status: 500 }
      );
    }

    // 11. DB에 프로젝트 정보 저장
    const { data: project, error: dbError } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: repo.name,
        repo_url: repo.url,
        repo_owner: repo.owner,
        repo_name: repo.name,
        framework: framework,
        deploy_target: finalDeployTarget,
        default_branch: defaultBranch,
        deployment_url: strategy.estimateDeploymentUrl(repo.name, repo.name),
        status: "pending",
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      return NextResponse.json(
        {
          success: false,
          error: `Failed to save project to database: ${dbError.message}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      projectId: project.id,
    });
  } catch (error: any) {
    console.error("Project creation error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create project",
      },
      { status: 500 }
    );
  }
}

// CORS preflight는 next.config.js의 전역 설정으로 처리됩니다.
// OPTIONS 핸들러를 제거하여 헤더 중복 문제를 방지합니다.
