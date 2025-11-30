"use client";

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, ExternalLink, CheckCircle2, XCircle, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNotifications } from "@/contexts/NotificationContext";
import { getIntegrationsByProvider, getDecryptedToken } from "@/utils/integrations";
import { addDomainToProject, removeVercelDomain, type AddDomainResult } from "@/utils/domains";

interface ProjectDomainsProps {
  project: any;
  onUpdate?: (updatedProject: any) => void;
}

export function ProjectDomains({ project, onUpdate }: ProjectDomainsProps) {
  const [domains, setDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [domainToDelete, setDomainToDelete] = useState<string | null>(null);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<string>("");
  const [loadingIntegrations, setLoadingIntegrations] = useState(true);
  const { notify } = useNotifications();

  useEffect(() => {
    loadIntegrations();
    // TODO: 실제로는 프로젝트에 연결된 도메인 목록을 API에서 가져와야 함
    // 현재는 빈 배열로 시작
  }, [project]);

  const loadIntegrations = async () => {
    setLoadingIntegrations(true);
    try {
      const provider = project?.deploy_target?.toLowerCase() || "vercel";
      const result = await getIntegrationsByProvider(provider as any);
      if (result.error) {
        console.warn("Failed to load integrations:", result.error);
        notify("warning", "Integration Load Failed", result.error);
      } else if (result.integrations && result.integrations.length > 0) {
        setIntegrations(result.integrations);
        setSelectedIntegrationId(result.integrations[0].id);
      } else {
        setIntegrations([]);
        setSelectedIntegrationId("");
        notify("info", "No Integrations", `No ${provider} integrations found. Please add one in Settings.`);
      }
    } catch (error: any) {
      console.error("Error loading integrations:", error);
      notify("error", "Error", "Failed to load integrations. Please try refreshing the page.");
    } finally {
      setLoadingIntegrations(false);
    }
  };

  const handleAddDomain = async () => {
    if (!newDomain.trim()) {
      notify("error", "Validation Error", "Please enter a domain name.");
      return;
    }

    // 간단한 도메인 형식 검증
    const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
    if (!domainRegex.test(newDomain.trim())) {
      notify("error", "Invalid Domain", "Please enter a valid domain name (e.g., myapp.com)");
      return;
    }

    if (!selectedIntegrationId) {
      notify("error", "Integration Required", "Please select a deployment provider integration.");
      return;
    }

    setAdding(true);
    try {
      const result: AddDomainResult = await addDomainToProject(
        project,
        newDomain.trim(),
        selectedIntegrationId
      );

      if (result.success) {
        notify("success", "Domain Added", `Domain ${result.domain} has been added successfully.`);
        setDomains([...domains, result.domain!]);
        setNewDomain("");

        // DNS 레코드 안내 표시
        if (result.dnsRecords && result.dnsRecords.length > 0) {
          const dnsInfo = result.dnsRecords
            .map((record) => `${record.type}: ${record.name} → ${record.value}`)
            .join("\n");

          notify(
            "info",
            "DNS Configuration Required",
            `Please configure the following DNS records:\n\n${dnsInfo}\n\nThis may take a few minutes to propagate.`
          );
        }
      } else {
        notify("error", "Add Domain Failed", result.error || "Failed to add domain.");
      }
    } catch (error: any) {
      notify("error", "Error", error.message || "An unexpected error occurred.");
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveDomain = async () => {
    if (!domainToDelete || !selectedIntegrationId) return;

    setRemoving(domainToDelete);
    try {
      const tokenResult = await getDecryptedToken(selectedIntegrationId);
      if (tokenResult.error || !tokenResult.token) {
        notify("error", "Token Error", tokenResult.error || "Failed to retrieve integration token");
        return;
      }

      const provider = project.deploy_target?.toLowerCase() || "vercel";
      let result;

      if (provider === "vercel") {
        const projectName = project.name.toLowerCase().replace(/[^a-z0-9-]/g, "-");
        result = await removeVercelDomain(projectName, domainToDelete, tokenResult.token);
      } else {
        notify("error", "Not Supported", `Domain removal not yet supported for provider: ${provider}`);
        return;
      }

      if (result.success) {
        notify("success", "Domain Removed", `Domain ${domainToDelete} has been removed successfully.`);
        setDomains(domains.filter((d) => d !== domainToDelete));
      } else {
        notify("error", "Remove Failed", result.error || "Failed to remove domain.");
      }
    } catch (error: any) {
      notify("error", "Error", error.message || "An unexpected error occurred.");
    } finally {
      setRemoving(null);
      setDeleteDialogOpen(false);
      setDomainToDelete(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    notify("success", "Copied", "Copied to clipboard!");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white">Custom Domains</CardTitle>
          <CardDescription className="text-zinc-400">
            Add custom domains to your deployment. Configure DNS records as instructed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Integration 선택 */}
          <div>
            <Label className="text-sm font-medium mb-2 block text-zinc-400">
              Deployment Provider
            </Label>
            {loadingIntegrations ? (
              <div className="flex items-center gap-2 text-zinc-500 text-sm py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading integrations...
              </div>
            ) : integrations.length > 0 ? (
              <>
                <select
                  value={selectedIntegrationId}
                  onChange={(e) => setSelectedIntegrationId(e.target.value)}
                  disabled={adding}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {integrations.map((integration) => (
                    <option key={integration.id} value={integration.id} className="bg-zinc-950">
                      {integration.alias}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-zinc-500 mt-1">
                  Select the integration to use for domain management
                </p>
              </>
            ) : (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded text-sm text-yellow-400">
                <p className="mb-2">
                  No {project?.deploy_target || "vercel"} integrations found.
                </p>
                <Link
                  to="/dashboard/settings"
                  className="underline hover:text-yellow-300 inline-flex items-center gap-1"
                >
                  <span>Add integration in Settings</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          {/* 도메인 추가 폼 */}
          <div>
            <Label className="text-sm font-medium mb-2 block text-zinc-400">Add Domain</Label>
            <div className="flex gap-2">
              <Input
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="myapp.com"
                className="bg-zinc-950 border-zinc-800 text-zinc-300 font-mono"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddDomain();
                  }
                }}
              />
              <Button
                onClick={handleAddDomain}
                disabled={adding || !newDomain.trim() || !selectedIntegrationId}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {adding ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" /> Add
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Enter a domain name (e.g., myapp.com or www.myapp.com)
            </p>
          </div>

          {/* 도메인 목록 */}
          {domains.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium block text-zinc-400">Connected Domains</Label>
              {domains.map((domain) => (
                <Card key={domain} className="bg-zinc-950 border-zinc-800">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-white font-mono text-sm">{domain}</p>
                        <p className="text-xs text-zinc-500 mt-1">
                          Configure DNS: CNAME → cname.vercel-dns.com
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(`CNAME ${domain} cname.vercel-dns.com`)}
                        className="border-zinc-700"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setDomainToDelete(domain);
                          setDeleteDialogOpen(true);
                        }}
                        disabled={removing === domain}
                        className="border-red-900/50 text-red-400 hover:bg-red-900/20"
                      >
                        {removing === domain ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {domains.length === 0 && (
            <div className="text-center py-8 text-zinc-500 text-sm">
              No custom domains configured yet. Add a domain above to get started.
            </div>
          )}
        </CardContent>
      </Card>

      {/* 워크플로우 가이드 */}
      <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/10 border-green-500/20">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-green-400">🌐 커스텀 도메인 배포 워크플로우</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-zinc-400">
          <div>
            <p className="font-medium text-green-300 mb-1">📋 단계별 가이드</p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>프로젝트가 Vercel에 배포되어 있어야 합니다 (Overview 탭에서 확인)</li>
              <li>Deployment Provider에서 사용할 Vercel 계정을 선택하세요</li>
              <li>도메인을 입력하고 "Add Domain" 버튼을 클릭하세요</li>
              <li>DNS 설정 가이드를 확인하고 도메인 제공업체에서 설정하세요</li>
              <li>DNS 전파 대기 (보통 24-48시간, 빠르면 몇 분)</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-green-300 mb-1">💡 사용 시나리오</p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>프로덕션 도메인 연결 (예: myapp.com)</li>
              <li>스테이징 환경 설정 (예: staging.myapp.com)</li>
              <li>브랜드 도메인 사용</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-green-300 mb-1">⚠️ 전제 조건</p>
            <ul className="list-disc list-inside space-y-1 text-xs text-zinc-500 ml-2">
              <li>프로젝트가 이미 배포되어 있어야 함</li>
              <li>도메인을 소유하고 있어야 함</li>
              <li>DNS 설정 권한이 있어야 함</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* DNS 설정 가이드 */}
      <Card className="bg-blue-900/10 border-blue-900/20">
        <CardHeader>
          <CardTitle className="text-blue-400 text-sm">🔧 DNS Configuration Guide</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-zinc-400 space-y-2">
          <p>After adding a domain, configure the following DNS records:</p>
          <div className="bg-zinc-950 p-3 rounded border border-zinc-800 font-mono text-xs">
            <p className="text-zinc-300">Type: CNAME</p>
            <p className="text-zinc-300">Name: your-domain.com</p>
            <p className="text-zinc-300">Value: cname.vercel-dns.com</p>
          </div>
          <p className="text-xs text-zinc-500 mt-2">
            DNS changes may take a few minutes to propagate. You can verify the configuration in
            your domain registrar's DNS settings.
          </p>
        </CardContent>
      </Card>

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Domain?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the domain <strong className="text-white">{domainToDelete}</strong>{" "}
              from your deployment. The domain will no longer be accessible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveDomain}
              className="bg-red-600 hover:bg-red-700 text-white border-0"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

