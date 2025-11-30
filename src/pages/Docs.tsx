import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  BookOpen, 
  Rocket, 
  Settings, 
  Code, 
  Zap, 
  Shield, 
  HelpCircle, 
  ArrowRight,
  Github,
  ExternalLink,
  CheckCircle2,
  FileText,
  Terminal,
  Server,
  Database,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/Logo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-white selection:bg-purple-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto border-b border-zinc-800/50">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo size={32} className="w-8 h-8" />
          <span className="font-bold text-xl tracking-tight">DeployVibe</span>
        </Link>
        <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <Link to="/docs" className="text-white">Docs</Link>
          <Link to="/login" className="hover:text-white transition-colors">Login</Link>
        </nav>
        <Link to="/dashboard">
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
            Dashboard
          </Button>
        </Link>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">Documentation</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            DeployVibe Documentation
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
            바이브코딩 후 GitHub에 버전관리하는 사이트의 배포를 한번에 도와주는 서비스
          </p>
        </motion.div>

        {/* Quick Start Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-16"
        >
          <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Rocket className="w-6 h-6 text-purple-400" />
                <CardTitle className="text-2xl">빠른 시작</CardTitle>
              </div>
              <CardDescription className="text-zinc-400">
                5분 안에 첫 배포를 시작하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                      1
                    </div>
                    <h3 className="font-semibold">GitHub 로그인</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    GitHub 계정으로 로그인하여 레포지토리 접근 권한을 부여하세요.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                      2
                    </div>
                    <h3 className="font-semibold">프로젝트 생성</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    GitHub 레포지토리 URL을 입력하고 배포 설정을 완료하세요.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                      3
                    </div>
                    <h3 className="font-semibold">자동 배포</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    GitHub Actions가 자동으로 빌드하고 배포합니다.
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800">
                <Link to="/dashboard/new">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                    지금 시작하기 <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Documentation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-16"
        >
          <Tabs defaultValue="getting-started" className="w-full">
            <TabsList className="bg-zinc-900 border border-zinc-800 mb-6">
              <TabsTrigger value="getting-started" className="data-[state=active]:bg-zinc-800">
                시작하기
              </TabsTrigger>
              <TabsTrigger value="features" className="data-[state=active]:bg-zinc-800">
                주요 기능
              </TabsTrigger>
              <TabsTrigger value="integrations" className="data-[state=active]:bg-zinc-800">
                연동 설정
              </TabsTrigger>
              <TabsTrigger value="troubleshooting" className="data-[state=active]:bg-zinc-800">
                문제 해결
              </TabsTrigger>
            </TabsList>

            {/* Getting Started Tab */}
            <TabsContent value="getting-started" className="space-y-6">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-purple-400" />
                    설치 및 설정
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg">1. GitHub 로그인</h3>
                    <p className="text-zinc-400">
                      DeployVibe는 GitHub OAuth를 통해 레포지토리에 접근합니다. 
                      GitHub 계정으로 로그인하면 자동으로 필요한 권한이 부여됩니다.
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
                      <li>레포지토리 읽기/쓰기 권한</li>
                      <li>GitHub Actions 워크플로우 관리</li>
                      <li>Repository Secrets 설정</li>
                    </ul>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-zinc-800">
                    <h3 className="font-semibold text-lg">2. 배포 프로바이더 설정</h3>
                    <p className="text-zinc-400">
                      Vercel, Netlify, Cloudflare 등 배포 프로바이더의 API 토큰을 등록하세요.
                    </p>
                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800">
                      <p className="text-sm text-zinc-300 mb-2">설정 경로:</p>
                      <code className="text-xs text-purple-300 bg-purple-500/10 px-2 py-1 rounded">
                        Dashboard → Settings → Integrations
                      </code>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-zinc-800">
                    <h3 className="font-semibold text-lg">3. 첫 프로젝트 배포</h3>
                    <p className="text-zinc-400">
                      GitHub 레포지토리 URL을 입력하고 배포 설정을 완료하세요.
                    </p>
                    <Link to="/dashboard/new">
                      <Button variant="outline" className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10">
                        프로젝트 생성하기 <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Features Tab */}
            <TabsContent value="features" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-zinc-900/50 border-zinc-800">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Rocket className="w-5 h-5 text-purple-400" />
                      <CardTitle>자동 배포</CardTitle>
                    </div>
                    <CardDescription className="text-zinc-400">
                      GitHub에 push하면 자동으로 배포됩니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-zinc-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>GitHub Actions 자동 설정</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>프레임워크 자동 감지</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>빌드 설정 자동화</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900/50 border-zinc-800">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Eye className="w-5 h-5 text-purple-400" />
                      <CardTitle>프리뷰 배포</CardTitle>
                    </div>
                    <CardDescription className="text-zinc-400">
                      배포 전에 사이트를 미리 확인할 수 있습니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-zinc-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>고유 프리뷰 URL 생성</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>배포 전 사이트 확인</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>프리뷰에서 실제 배포로 승격</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900/50 border-zinc-800">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Code className="w-5 h-5 text-purple-400" />
                      <CardTitle>커밋 히스토리</CardTitle>
                    </div>
                    <CardDescription className="text-zinc-400">
                      특정 커밋을 선택하여 배포할 수 있습니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-zinc-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>커밋 히스토리 조회</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>특정 버전 배포</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>이전 버전으로 롤백</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900/50 border-zinc-800">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-5 h-5 text-purple-400" />
                      <CardTitle>AI 에러 분석</CardTitle>
                    </div>
                    <CardDescription className="text-zinc-400">
                      배포 실패 시 AI가 자동으로 원인을 분석합니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-zinc-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>에러 메시지 자동 분석</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>수정 방법 제안</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>원클릭 Quick Fix</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Integrations Tab */}
            <TabsContent value="integrations" className="space-y-6">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-purple-400" />
                    배포 프로바이더 연동
                  </CardTitle>
                  <CardDescription className="text-zinc-400">
                    Vercel, Netlify, Cloudflare 등 배포 프로바이더를 연동하세요
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Vercel */}
                  <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center font-bold text-xl">
                        ▲
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Vercel</h3>
                        <p className="text-sm text-zinc-400">Next.js, React, Vue 등 프레임워크 지원</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-zinc-400">
                      <p><strong className="text-zinc-300">토큰 생성:</strong></p>
                      <ol className="list-decimal list-inside space-y-1 ml-4">
                        <li>
                          <a 
                            href="https://vercel.com/account/tokens" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1"
                          >
                            Vercel Tokens 페이지
                            <ExternalLink className="w-3 h-3" />
                          </a> 접속
                        </li>
                        <li>"Create Token" 클릭</li>
                        <li>Scope: <Badge variant="outline" className="text-xs">Full Access</Badge></li>
                        <li>Expiration: <Badge variant="outline" className="text-xs">No expiration</Badge> (권장)</li>
                        <li>생성된 토큰을 복사하여 DeployVibe에 등록</li>
                      </ol>
                      <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded text-sm text-yellow-400">
                        <strong>⚠️ 중요:</strong> 프로젝트를 배포하기 전에 Vercel CLI로 프로젝트를 링크해야 합니다.
                        <code className="block mt-2 text-xs bg-zinc-900 px-2 py-1 rounded">
                          npx vercel link
                        </code>
                      </div>
                    </div>
                  </div>

                  {/* Netlify */}
                  <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-[#00C7B7] text-white flex items-center justify-center font-bold">
                        N
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Netlify</h3>
                        <p className="text-sm text-zinc-400">정적 사이트 및 서버리스 함수 지원</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-zinc-400">
                      <p><strong className="text-zinc-300">토큰 생성:</strong></p>
                      <ol className="list-decimal list-inside space-y-1 ml-4">
                        <li>
                          <a 
                            href="https://app.netlify.com/user/applications#personal-access-tokens" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1"
                          >
                            Netlify User Settings
                            <ExternalLink className="w-3 h-3" />
                          </a> 접속
                        </li>
                        <li>"New access token" 클릭</li>
                        <li>설명 입력 후 "Generate token" 클릭</li>
                        <li>생성된 토큰을 복사하여 DeployVibe에 등록</li>
                      </ol>
                    </div>
                  </div>

                  {/* Cloudflare */}
                  <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-orange-500 text-white flex items-center justify-center">
                        ☁
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Cloudflare Pages</h3>
                        <p className="text-sm text-zinc-400">글로벌 CDN과 빠른 배포</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-zinc-400">
                      <p><strong className="text-zinc-300">토큰 생성:</strong></p>
                      <ol className="list-decimal list-inside space-y-1 ml-4">
                        <li>
                          <a 
                            href="https://dash.cloudflare.com/profile/api-tokens" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-purple-400 hover:text-purple-300 underline inline-flex items-center gap-1"
                          >
                            Cloudflare API Tokens
                            <ExternalLink className="w-3 h-3" />
                          </a> 접속
                        </li>
                        <li>"Create Token" 클릭</li>
                        <li>"Edit Cloudflare Workers" 템플릿 선택 또는 Pages 권한 포함</li>
                        <li>생성된 토큰을 복사하여 DeployVibe에 등록</li>
                      </ol>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-800">
                    <Link to="/dashboard/settings/integrations">
                      <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                        Integration 설정하기 <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Troubleshooting Tab */}
            <TabsContent value="troubleshooting" className="space-y-6">
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-purple-400" />
                    자주 묻는 질문
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="github-token" className="border-zinc-800">
                      <AccordionTrigger className="text-left text-zinc-300 hover:text-white">
                        GitHub 토큰이 없다는 에러가 발생해요
                      </AccordionTrigger>
                      <AccordionContent className="text-zinc-400 space-y-2">
                        <p>GitHub 토큰은 GitHub OAuth 로그인 시 자동으로 저장됩니다.</p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>로그아웃 후 GitHub로 다시 로그인하세요</li>
                          <li>이메일 로그인은 GitHub 토큰을 제공하지 않습니다</li>
                          <li>GitHub OAuth 권한을 확인하세요</li>
                        </ul>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="vercel-project" className="border-zinc-800">
                      <AccordionTrigger className="text-left text-zinc-300 hover:text-white">
                        Vercel에 프로젝트가 나타나지 않아요
                      </AccordionTrigger>
                      <AccordionContent className="text-zinc-400 space-y-2">
                        <p>Vercel Token만 등록했다고 프로젝트가 자동 생성되지 않습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>Vercel CLI 설치: <code className="bg-zinc-900 px-1 rounded">npm install -g vercel</code></li>
                          <li>프로젝트 디렉토리에서: <code className="bg-zinc-900 px-1 rounded">npx vercel link</code></li>
                          <li>프로젝트 링크 완료 후 DeployVibe에서 배포 진행</li>
                        </ol>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="deployment-failed" className="border-zinc-800">
                      <AccordionTrigger className="text-left text-zinc-300 hover:text-white">
                        배포가 실패했어요
                      </AccordionTrigger>
                      <AccordionContent className="text-zinc-400 space-y-2">
                        <p>배포 실패 시 다음을 확인하세요:</p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>GitHub Actions 로그 확인</li>
                          <li>필수 환경 변수 설정 확인</li>
                          <li>프로젝트가 Vercel/Netlify에 링크되어 있는지 확인</li>
                          <li>AI 에러 분석 기능 사용 (프로젝트 상세 페이지)</li>
                        </ul>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="preview-url" className="border-zinc-800">
                      <AccordionTrigger className="text-left text-zinc-300 hover:text-white">
                        프리뷰 URL이 작동하지 않아요
                      </AccordionTrigger>
                      <AccordionContent className="text-zinc-400 space-y-2">
                        <p>프리뷰 URL은 현재 개발 중인 기능입니다.</p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>프리뷰 도메인(nanum.online) DNS 설정이 필요합니다</li>
                          <li>현재는 Vercel/Netlify의 Preview URL을 사용합니다</li>
                          <li>프리뷰 배포 상태는 프로젝트 상세 페이지에서 확인할 수 있습니다</li>
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>

              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-purple-400" />
                    문제 해결 가이드
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                      <h3 className="font-semibold mb-2 text-zinc-300">빠른 시작</h3>
                      <p className="text-sm text-zinc-400 mb-3">
                        프로젝트 설정부터 배포까지의 전체 과정
                      </p>
                      <Link to="/dashboard/new">
                        <Button variant="outline" size="sm" className="border-purple-500/50 text-purple-400">
                          가이드 보기 <ArrowRight className="ml-2 w-3 h-3" />
                        </Button>
                      </Link>
                    </div>

                    <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                      <h3 className="font-semibold mb-2 text-zinc-300">Vercel CLI 설정</h3>
                      <p className="text-sm text-zinc-400 mb-3">
                        Vercel 프로젝트 링크 방법
                      </p>
                      <a 
                        href="https://vercel.com/docs/cli" 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm" className="border-purple-500/50 text-purple-400">
                          공식 문서 <ExternalLink className="ml-2 w-3 h-3" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Additional Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-16"
        >
          <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/10 border-purple-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                추가 리소스
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:border-purple-500/50 transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Github className="w-5 h-5 text-zinc-400 group-hover:text-purple-400 transition-colors" />
                    <h3 className="font-semibold">GitHub</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    레포지토리 관리 및 워크플로우 설정
                  </p>
                </a>

                <a 
                  href="https://vercel.com/docs" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:border-purple-500/50 transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Server className="w-5 h-5 text-zinc-400 group-hover:text-purple-400 transition-colors" />
                    <h3 className="font-semibold">Vercel Docs</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    Vercel 배포 및 설정 가이드
                  </p>
                </a>

                <a 
                  href="https://supabase.com/docs" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:border-purple-500/50 transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Database className="w-5 h-5 text-zinc-400 group-hover:text-purple-400 transition-colors" />
                    <h3 className="font-semibold">Supabase Docs</h3>
                  </div>
                  <p className="text-sm text-zinc-400">
                    인증 및 데이터베이스 설정
                  </p>
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-800/50 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Logo size={24} className="w-6 h-6" />
              <span className="font-bold text-lg">DeployVibe</span>
            </div>
            <div className="flex gap-6 text-sm text-zinc-400">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <Link to="/docs" className="hover:text-white transition-colors">Docs</Link>
              <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-zinc-500">
            <p>© 2025 DeployVibe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

