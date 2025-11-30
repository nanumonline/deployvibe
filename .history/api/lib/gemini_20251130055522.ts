import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Gemini API 클라이언트 초기화
 */
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY environment variable is not set. Please set it in api/.env.local"
    );
  }

  return new GoogleGenerativeAI(apiKey);
}

/**
 * 사용 가능한 모델 목록 가져오기 (API를 통해 동적으로 확인)
 */
/**
 * 사용 가능한 모델 목록 가져오기 (API를 통해 동적으로 확인)
 * v1과 v1beta 두 버전을 모두 시도하여 사용 가능한 모델 찾기
 */
async function listAvailableModels(client: any): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return [];
  
  // v1과 v1beta 모두 시도
  const apiVersions = ['v1', 'v1beta'];
  
  for (const version of apiVersions) {
    try {
      console.log(`[Gemini] Fetching models from ${version} API...`);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/${version}/models?key=${apiKey}`
      );
      
      if (response.ok) {
        const data = await response.json();
        const models = data.models
          ?.filter((m: any) => 
            m.name && 
            m.supportedGenerationMethods?.includes('generateContent') &&
            m.name.includes('gemini')
          )
          ?.map((m: any) => {
            // "models/gemini-1.5-flash" -> "gemini-1.5-flash"
            return m.name.replace(/^models\//, '');
          })
          ?.slice(0, 10) || []; // 최대 10개만
        
        if (models.length > 0) {
          console.log(`[Gemini] Found ${models.length} available models from ${version} API:`, models);
          return models;
        }
      } else {
        console.warn(`[Gemini] ${version} API returned ${response.status}, trying next version...`);
      }
    } catch (error: any) {
      console.warn(`[Gemini] Error fetching models from ${version}:`, error.message);
      continue;
    }
  }
  
  console.warn("[Gemini] Could not fetch models from any API version, using fallback list");
  return [];
}

/**
 * 여러 모델을 시도하여 사용 가능한 모델 찾기
 */
async function tryModels(client: any, models: string[], prompt: string) {
  for (const modelName of models) {
    try {
      console.log(`[Gemini] Trying model: ${modelName}`);
      const model = client.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      console.log(`[Gemini] Success with model: ${modelName}`);
      return text;
    } catch (error: any) {
      console.warn(`[Gemini] Model ${modelName} failed:`, error.message);
      // 마지막 모델이 아니면 계속 시도
      if (models.indexOf(modelName) < models.length - 1) {
        continue;
      }
      throw error; // 모든 모델이 실패하면 마지막 에러를 throw
    }
  }
  throw new Error("All models failed");
}

/**
 * 에러 메시지를 분석하고 수정 제안을 생성합니다.
 * 
 * @param errorMessage - 에러 메시지
 * @param context - 추가 컨텍스트 (프레임워크, 배포 타겟, 로그 등)
 * @returns 수정 제안 텍스트
 */
export async function analyzeErrorAndSuggestFix(
  errorMessage: string,
  context?: {
    framework?: string;
    deployTarget?: string;
    logs?: string;
    repositoryUrl?: string;
  }
): Promise<{
  analysis: string;
  suggestions: string[];
  fixSteps: string[];
}> {
  try {
    const client = getGeminiClient();
    
    // 사용 가능한 모델 목록 (우선순위 순)
    // 다양한 모델 이름 변형을 시도 (최신 모델 우선)
    // 환경 변수가 설정되어 있으면 우선 사용하되, 실패 시 다른 모델도 시도
    const defaultModels = [
      "gemini-2.0-flash-exp",  // 실험적 최신 모델
      "gemini-2.0-flash",
      "gemini-1.5-flash-002",  // 구체적인 버전
      "gemini-1.5-pro-002",
      "gemini-1.5-flash-latest",
      "gemini-1.5-pro-latest",
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro",
    ];
    
    let availableModels: string[];
    if (process.env.GEMINI_MODEL) {
      // 환경 변수가 설정되어 있으면 우선 사용, 실패 시 다른 모델 시도
      availableModels = [
        process.env.GEMINI_MODEL,
        ...defaultModels.filter(m => m !== process.env.GEMINI_MODEL)
      ];
    } else {
      // 사용 가능한 모델 목록을 동적으로 가져오기 시도
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        const listResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
        );
        if (listResponse.ok) {
          const listData = await listResponse.json();
          const apiModels = (listData.models || [])
            ?.filter((m: any) => 
              m.name && 
              m.supportedGenerationMethods?.includes('generateContent') &&
              m.name.includes('gemini')
            )
            ?.map((m: any) => m.name.replace('models/', ''))
            ?.slice(0, 5) || [];
          
          if (apiModels.length > 0) {
            console.log(`[Gemini] Found ${apiModels.length} available models from API:`, apiModels);
            availableModels = [...apiModels, ...defaultModels.filter(m => !apiModels.includes(m))];
          } else {
            availableModels = defaultModels;
          }
        } else {
          availableModels = defaultModels;
        }
      } catch (listError) {
        console.warn("[Gemini] Could not fetch model list, using defaults");
        availableModels = defaultModels;
      }
    }

    const contextInfo = context
      ? `
Context:
- Framework: ${context.framework || "Unknown"}
- Deploy Target: ${context.deployTarget || "Unknown"}
- Repository: ${context.repositoryUrl || "Unknown"}
${context.logs ? `\nRecent Logs:\n${context.logs.substring(0, 2000)}` : ""}
`
      : "";

    const prompt = `You are an expert DevOps engineer helping users fix deployment errors. Analyze the following error and provide helpful suggestions.

${contextInfo}

Error Message:
${errorMessage}

Please provide:
1. A brief analysis of what went wrong
2. 3-5 specific suggestions to fix the error (prioritized)
3. Step-by-step fix instructions

Format your response as JSON:
{
  "analysis": "Brief explanation of the error",
  "suggestions": ["suggestion 1", "suggestion 2", ...],
  "fixSteps": ["step 1", "step 2", ...]
}

Be concise, practical, and action-oriented. Focus on the most common causes and solutions.`;

    // 여러 모델을 시도하여 사용 가능한 모델 찾기
    const text = await tryModels(client, availableModels, prompt);

    // JSON 응답 추출 (마크다운 코드 블록 제거)
    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }

    const parsed = JSON.parse(jsonText);

    return {
      analysis: parsed.analysis || "Error analysis completed.",
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions
        : [parsed.suggestions || "Please check the error message and logs."],
      fixSteps: Array.isArray(parsed.fixSteps)
        ? parsed.fixSteps
        : [parsed.fixSteps || "Review the error and try again."],
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // GEMINI_API_KEY가 없거나 잘못된 경우
    if (error.message?.includes("GEMINI_API_KEY") || error.message?.includes("API key")) {
      return {
        analysis: "Gemini API 키가 설정되지 않았습니다. AI 에러 분석 기능을 사용하려면 API 키가 필요합니다.",
        suggestions: [
          "api/.env.local 파일에 GEMINI_API_KEY를 추가하세요",
          "Google AI Studio(https://makersuite.google.com/app/apikey)에서 API 키를 발급받으세요",
          "API 키를 설정한 후 API 서버를 재시작하세요",
        ],
        fixSteps: [
          "1. https://makersuite.google.com/app/apikey 접속하여 API 키 발급",
          "2. api/.env.local 파일에 GEMINI_API_KEY=your_key_here 추가",
          "3. API 서버 재시작 (npm run dev:all 또는 cd api && npm run dev)",
          "4. Re-analyze 버튼을 다시 클릭해보세요",
        ],
      };
    }
    
    // 모델 이름 에러인 경우
    if (error.message?.includes("is not found") || error.message?.includes("not supported") || error.message?.includes("404")) {
      return {
        analysis: "Gemini 모델 이름이 잘못되었거나 현재 API 버전에서 지원되지 않습니다. 모델 이름을 확인하세요.",
        suggestions: [
          "api/.env.local 파일에 GEMINI_MODEL 환경 변수를 추가하세요",
          "사용 가능한 모델: gemini-pro, gemini-1.5-pro, gemini-1.5-flash",
          "기본값으로 gemini-pro가 사용됩니다 (가장 안정적)",
          "API 서버를 재시작하세요",
        ],
        fixSteps: [
          "1. api/.env.local 파일에 다음 중 하나 추가:",
          "   GEMINI_MODEL=gemini-pro (권장, 가장 안정적)",
          "   또는",
          "   GEMINI_MODEL=gemini-1.5-pro",
          "   또는",
          "   GEMINI_MODEL=gemini-1.5-flash",
          "2. API 서버 재시작 (npm run dev:all 또는 cd api && npm run dev)",
          "3. Re-analyze 버튼을 다시 클릭해보세요",
        ],
      };
    }
    
    // 실제 에러를 포함한 분석 제공
    const errorDetails = error.message || "Unknown error";
    return {
      analysis: `AI 분석 중 오류가 발생했습니다: ${errorDetails}\n\n아래는 에러 메시지를 기반으로 한 일반적인 해결 방법입니다:`,
      suggestions: [
        `원래 에러: ${errorMessage.substring(0, 100)}${errorMessage.length > 100 ? '...' : ''}`,
        "GitHub Actions 로그에서 구체적인 에러 메시지를 확인하세요",
        "에러 메시지를 검색하여 유사한 문제 해결 방법을 찾아보세요",
        "프로젝트 설정 및 환경 변수를 확인하세요",
      ],
      fixSteps: [
        "1. GitHub Actions 로그 확인: 'View Logs' 버튼 클릭",
        "2. 에러 메시지 복사 후 검색 엔진에서 검색",
        "3. 에러 메시지의 주요 키워드로 Stack Overflow 검색",
        "4. 프로젝트 문서 및 공식 가이드 확인",
      ],
    };
  }
}

/**
 * GitHub Actions 로그를 분석하여 문제점을 찾고 수정 제안을 제공합니다.
 */
export async function analyzeWorkflowLogs(
  logs: string,
  context?: {
    framework?: string;
    deployTarget?: string;
    workflowName?: string;
  }
): Promise<{
  analysis: string;
  suggestions: string[];
  fixSteps: string[];
}> {
  try {
    const client = getGeminiClient();
    
    // 사용 가능한 모델 목록 (우선순위 순)
    // 다양한 모델 이름 변형을 시도 (최신 모델 우선)
    // 환경 변수가 설정되어 있으면 우선 사용하되, 실패 시 다른 모델도 시도
    const defaultModels = [
      "gemini-2.0-flash-exp",  // 실험적 최신 모델
      "gemini-2.0-flash",
      "gemini-1.5-flash-002",  // 구체적인 버전
      "gemini-1.5-pro-002",
      "gemini-1.5-flash-latest",
      "gemini-1.5-pro-latest",
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro",
    ];
    
    let availableModels: string[];
    if (process.env.GEMINI_MODEL) {
      // 환경 변수가 설정되어 있으면 우선 사용, 실패 시 다른 모델 시도
      availableModels = [
        process.env.GEMINI_MODEL,
        ...defaultModels.filter(m => m !== process.env.GEMINI_MODEL)
      ];
    } else {
      // 사용 가능한 모델 목록을 동적으로 가져오기 시도
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        const listResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
        );
        if (listResponse.ok) {
          const listData = await listResponse.json();
          const apiModels = (listData.models || [])
            ?.filter((m: any) => 
              m.name && 
              m.supportedGenerationMethods?.includes('generateContent') &&
              m.name.includes('gemini')
            )
            ?.map((m: any) => m.name.replace('models/', ''))
            ?.slice(0, 5) || [];
          
          if (apiModels.length > 0) {
            console.log(`[Gemini] Found ${apiModels.length} available models from API:`, apiModels);
            availableModels = [...apiModels, ...defaultModels.filter(m => !apiModels.includes(m))];
          } else {
            availableModels = defaultModels;
          }
        } else {
          availableModels = defaultModels;
        }
      } catch (listError) {
        console.warn("[Gemini] Could not fetch model list, using defaults");
        availableModels = defaultModels;
      }
    }

    const contextInfo = context
      ? `
Context:
- Framework: ${context.framework || "Unknown"}
- Deploy Target: ${context.deployTarget || "Unknown"}
- Workflow: ${context.workflowName || "Unknown"}
`
      : "";

    // 로그가 너무 길면 요약
    const logPreview = logs.length > 3000 ? logs.substring(0, 3000) + "... (truncated)" : logs;

    const prompt = `You are an expert DevOps engineer analyzing GitHub Actions workflow logs to identify and fix deployment errors.

${contextInfo}

Workflow Logs:
${logPreview}

Please analyze these logs and provide:
1. A brief analysis of what failed
2. 3-5 specific suggestions to fix the error (prioritized)
3. Step-by-step fix instructions

Format your response as JSON:
{
  "analysis": "Brief explanation of what went wrong based on the logs",
  "suggestions": ["suggestion 1", "suggestion 2", ...],
  "fixSteps": ["step 1", "step 2", ...]
}

Be concise, practical, and action-oriented. Focus on the specific errors visible in the logs.`;

    // 여러 모델을 시도하여 사용 가능한 모델 찾기
    const text = await tryModels(client, availableModels, prompt);

    // JSON 응답 추출
    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }

    const parsed = JSON.parse(jsonText);

    return {
      analysis: parsed.analysis || "Log analysis completed.",
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions
        : [parsed.suggestions || "Please check the logs for errors."],
      fixSteps: Array.isArray(parsed.fixSteps)
        ? parsed.fixSteps
        : [parsed.fixSteps || "Review the logs and try again."],
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // GEMINI_API_KEY가 없거나 잘못된 경우
    if (error.message?.includes("GEMINI_API_KEY") || error.message?.includes("API key")) {
      return {
        analysis: "Gemini API 키가 설정되지 않았습니다. AI 에러 분석 기능을 사용하려면 API 키가 필요합니다.",
        suggestions: [
          "api/.env.local 파일에 GEMINI_API_KEY를 추가하세요",
          "Google AI Studio(https://makersuite.google.com/app/apikey)에서 API 키를 발급받으세요",
          "API 키를 설정한 후 API 서버를 재시작하세요",
        ],
        fixSteps: [
          "1. https://makersuite.google.com/app/apikey 접속하여 API 키 발급",
          "2. api/.env.local 파일에 GEMINI_API_KEY=your_key_here 추가",
          "3. API 서버 재시작 (npm run dev:all 또는 cd api && npm run dev)",
          "4. Re-analyze 버튼을 다시 클릭해보세요",
        ],
      };
    }
    
    // 모델 이름 에러인 경우
    if (error.message?.includes("is not found") || error.message?.includes("not supported") || error.message?.includes("404")) {
      return {
        analysis: "Gemini 모델 이름이 잘못되었거나 현재 API 버전에서 지원되지 않습니다. 모델 이름을 확인하세요.",
        suggestions: [
          "api/.env.local 파일에 GEMINI_MODEL 환경 변수를 추가하세요",
          "사용 가능한 모델: gemini-pro, gemini-1.5-pro, gemini-1.5-flash",
          "기본값으로 gemini-pro가 사용됩니다 (가장 안정적)",
          "API 서버를 재시작하세요",
        ],
        fixSteps: [
          "1. api/.env.local 파일에 다음 중 하나 추가:",
          "   GEMINI_MODEL=gemini-pro (권장, 가장 안정적)",
          "   또는",
          "   GEMINI_MODEL=gemini-1.5-pro",
          "   또는",
          "   GEMINI_MODEL=gemini-1.5-flash",
          "2. API 서버 재시작 (npm run dev:all 또는 cd api && npm run dev)",
          "3. Re-analyze 버튼을 다시 클릭해보세요",
        ],
      };
    }
    
    // 로그 기반 일반적인 분석 제공
    const errorLines = logs.split('\n').filter(line => 
      line.toLowerCase().includes('error') || 
      line.toLowerCase().includes('fail') || 
      line.toLowerCase().includes('exception')
    ).slice(0, 5);
    
    return {
      analysis: `AI 분석 중 오류가 발생했습니다. 로그에서 발견된 주요 에러 메시지:\n\n${errorLines.join('\n') || '로그를 확인할 수 없습니다.'}`,
      suggestions: [
        "로그에서 'error', 'fail', 'exception' 키워드가 있는 라인을 찾으세요",
        "빌드 에러인 경우 의존성 설치 문제일 수 있습니다",
        "환경 변수 에러인 경우 GitHub Secrets 설정을 확인하세요",
        "권한 에러인 경우 GitHub 권한 설정을 확인하세요",
      ],
      fixSteps: [
        "1. GitHub Actions 로그에서 에러 라인 찾기",
        "2. 에러 메시지의 주요 키워드로 검색",
        "3. 해당 키워드에 대한 해결 방법 적용",
        "4. 수정 후 재배포",
      ],
    };
  }
}

