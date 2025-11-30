import { Octokit } from "@octokit/rest";
import { supabase } from "@/utils/supabase/client";

export interface GitHubRepoAnalysis {
  success: boolean;
  repo?: {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    is_private: boolean;
    default_branch: string;
  };
  analysis?: {
    framework: string;
    buildCommand: string;
    outputDir: string;
    detectedFiles: string[];
  };
  error?: string;
}

/**
 * GitHub Repository를 분석하여 프레임워크와 빌드 설정을 감지합니다.
 * @param repoUrl - GitHub repository URL (예: https://github.com/owner/repo)
 * @returns 분석 결과
 */
export async function analyzeGitHubRepo(
  repoUrl: string
): Promise<GitHubRepoAnalysis> {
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

    // 2. URL 파싱 (https://github.com/owner/repo)
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?\/?$/);
    if (!match) {
      return {
        success: false,
        error: "Invalid GitHub URL format",
      };
    }

    const [_, owner, repo] = match;

    // 3. GitHub API 클라이언트 초기화
    // provider_token이 있으면 사용, 없으면 public 접근 시도
    const providerToken = session.provider_token;
    
    if (!providerToken) {
      return {
        success: false,
        error: "GitHub token not found. Please log in with GitHub.",
      };
    }

    const octokit = new Octokit({
      auth: providerToken,
    });

    try {
      // 4. Repo 정보 조회
      const { data: repoData } = await octokit.repos.get({
        owner,
        repo,
      });

      // 5. 프레임워크 감지 (파일 리스트 조회)
      let framework = "unknown";
      let buildCommand = "";
      let outputDir = "";
      let detectedFiles: string[] = [];

      try {
        const { data: contents } = await octokit.repos.getContent({
          owner,
          repo,
          path: "",
        });

        if (Array.isArray(contents)) {
          detectedFiles = contents.map((f: any) => f.name);

          // Next.js 감지
          if (
            detectedFiles.includes("next.config.js") ||
            detectedFiles.includes("next.config.mjs") ||
            detectedFiles.includes("next.config.ts")
          ) {
            framework = "Next.js";
            buildCommand = "npm run build";
            outputDir = ".next";
          }
          // Vite 감지
          else if (
            detectedFiles.includes("vite.config.js") ||
            detectedFiles.includes("vite.config.ts") ||
            detectedFiles.includes("vite.config.mjs")
          ) {
            framework = "Vite";
            buildCommand = "npm run build";
            outputDir = "dist";
          }
          // Python (FastAPI/Flask) 감지
          else if (
            detectedFiles.includes("requirements.txt") &&
            (detectedFiles.includes("main.py") ||
              detectedFiles.includes("app.py") ||
              detectedFiles.includes("fastapi") ||
              detectedFiles.includes("flask"))
          ) {
            framework = "Python (FastAPI/Flask)";
            buildCommand = "pip install -r requirements.txt";
            outputDir = "";
          }
          // React (CRA) 감지
          else if (
            detectedFiles.includes("package.json") &&
            detectedFiles.includes("public")
          ) {
            // package.json을 읽어서 확인
            try {
              const { data: packageJsonContent } = await octokit.repos.getContent({
                owner,
                repo,
                path: "package.json",
              });

              if (
                "content" in packageJsonContent &&
                packageJsonContent.content
              ) {
                // Base64 디코딩 (브라우저 호환)
                let decodedContent: string;
                if (typeof window !== "undefined" && typeof atob !== "undefined") {
                  decodedContent = atob(packageJsonContent.content);
                } else if (typeof Buffer !== "undefined") {
                  decodedContent = Buffer.from(packageJsonContent.content, "base64").toString();
                } else {
                  throw new Error("Base64 decoding is not supported");
                }
                const packageJson = JSON.parse(decodedContent);

                if (packageJson.dependencies?.react || packageJson.devDependencies?.react) {
                  framework = "React";
                  buildCommand = "npm run build";
                  outputDir = "build";
                } else {
                  framework = "Node.js";
                  buildCommand = "npm run build";
                  outputDir = "dist";
                }
              }
            } catch {
              framework = "Node.js";
              buildCommand = "npm run build";
              outputDir = "dist";
            }
          }
          // 일반 Node.js
          else if (detectedFiles.includes("package.json")) {
            framework = "Node.js";
            buildCommand = "npm run build";
            outputDir = "dist";
          }
        }
      } catch (contentError: any) {
        // 파일 리스트 조회 실패 시 기본값 사용
        console.warn("Failed to fetch repository contents:", contentError);
        framework = "unknown";
      }

      return {
        success: true,
        repo: {
          id: repoData.id,
          name: repoData.name,
          full_name: repoData.full_name,
          description: repoData.description || null,
          is_private: repoData.private,
          default_branch: repoData.default_branch,
        },
        analysis: {
          framework,
          buildCommand,
          outputDir,
          detectedFiles: detectedFiles.slice(0, 10), // 최대 10개 파일만 반환
        },
      };
    } catch (error: any) {
      console.error("GitHub API Error:", error);
      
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
        error: error.message || "Failed to analyze repository",
      };
    }
  } catch (error: any) {
    console.error("Analysis error:", error);
    return {
      success: false,
      error: error.message || "An unexpected error occurred",
    };
  }
}

