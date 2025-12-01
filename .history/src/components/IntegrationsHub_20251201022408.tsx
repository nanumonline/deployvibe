"use client";

import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, ExternalLink, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  getIntegrations,
  createIntegration,
  updateIntegration,
  deleteIntegration,
  type Integration,
  maskToken,
} from "@/utils/integrations";

const PROVIDER_INFO = {
  vercel: {
    name: "Vercel",
    icon: "▲",
    color: "text-black dark:text-white",
    bgColor: "bg-black dark:bg-white",
    getTokenUrl: "https://vercel.com/account/tokens",
  },
  netlify: {
    name: "Netlify",
    icon: "●",
    color: "text-green-500",
    bgColor: "bg-green-500",
    getTokenUrl: "https://app.netlify.com/user/applications#personal-access-tokens",
  },
  cloudflare: {
    name: "Cloudflare",
    icon: "☁",
    color: "text-orange-500",
    bgColor: "bg-orange-500",
    getTokenUrl: "https://dash.cloudflare.com/profile/api-tokens",
  },
  github_secondary: {
    name: "GitHub (Secondary)",
    icon: "●",
    color: "text-gray-500",
    bgColor: "bg-gray-500",
    getTokenUrl: "https://github.com/settings/tokens",
  },
};

export function IntegrationsHub() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIntegration, setEditingIntegration] = useState<Integration | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingIntegration, setDeletingIntegration] = useState<Integration | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { notify } = useNotifications();

  // Form state
  const [provider, setProvider] = useState<Integration["provider"]>("vercel");
  const [alias, setAlias] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    setLoading(true);
    const result = await getIntegrations();
    if (result.error) {
      notify("error", "Error", result.error);
    } else {
      setIntegrations(result.integrations);
    }
    setLoading(false);
  };

  const handleOpenDialog = (integration?: Integration) => {
    if (integration) {
      setEditingIntegration(integration);
      setProvider(integration.provider);
      setAlias(integration.alias);
      setToken(""); // 보안을 위해 토큰은 비워둠
    } else {
      setEditingIntegration(null);
      setProvider("vercel");
      setAlias("");
      setToken("");
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingIntegration(null);
    setProvider("vercel");
    setAlias("");
    setToken("");
  };

  const handleSubmit = async () => {
    if (!alias.trim()) {
      notify("error", "Validation Error", "Please enter an alias for this integration.");
      return;
    }

    if (!editingIntegration && !token.trim()) {
      notify("error", "Validation Error", "Please enter an access token.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingIntegration) {
        // 업데이트
        const result = await updateIntegration(editingIntegration.id, {
          alias: alias.trim(),
          ...(token.trim() && { token: token.trim() }),
        });

        if (result.error) {
          console.error("Update integration error:", result.error);
          notify("error", "Update Failed", result.error);
        } else {
          notify("success", "Integration Updated", "Integration has been updated successfully.");
          await fetchIntegrations();
          handleCloseDialog();
        }
      } else {
        // 생성
        console.log("Creating integration with:", { provider, alias: alias.trim(), tokenLength: token.trim().length });
        const result = await createIntegration({
          provider,
          alias: alias.trim(),
          token: token.trim(),
        });

        if (result.error) {
          console.error("Create integration error:", result.error);
          notify("error", "Creation Failed", result.error);
        } else {
          notify("success", "Integration Created", "Integration has been created successfully.");
          await fetchIntegrations();
          handleCloseDialog();
        }
      }
    } catch (error: any) {
      console.error("Integration submit error:", error);
      notify("error", "Error", error.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId || !deletingIntegration) return;

    const deletedProvider = deletingIntegration.provider;
    const deletedAlias = deletingIntegration.alias;

    const result = await deleteIntegration(deletingId);
    if (result.error) {
      notify("error", "Delete Failed", result.error);
    } else {
      notify("success", "Integration Deleted", "Integration has been deleted successfully.");
      await fetchIntegrations();
      
      // 삭제 후 바로 재등록 다이얼로그 열기
      setProvider(deletedProvider);
      setAlias(deletedAlias); // 기존 별칭 유지
      setToken("");
      setEditingIntegration(null);
      setDialogOpen(true);
      
      notify("info", "Re-register Integration", `Please enter a new token for ${deletedAlias}.`);
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
    setDeletingIntegration(null);
  };

  const groupedIntegrations = integrations.reduce((acc, integration) => {
    if (!acc[integration.provider]) {
      acc[integration.provider] = [];
    }
    acc[integration.provider].push(integration);
    return acc;
  }, {} as Record<string, Integration[]>);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-400">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Deployment Providers</h2>
          <p className="text-zinc-400 mt-1">Connect your hosting accounts to deploy projects.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => handleOpenDialog()}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Provider
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingIntegration ? "Edit Integration" : "Add New Integration"}
              </DialogTitle>
              <DialogDescription>
                {editingIntegration
                  ? "Update your integration settings."
                  : "Connect a deployment provider to use for your projects."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label className="text-zinc-300">Provider</Label>
                <Select
                  value={provider}
                  onValueChange={(value) => setProvider(value as Integration["provider"])}
                  disabled={!!editingIntegration}
                >
                  <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {Object.entries(PROVIDER_INFO).map(([key, info]) => (
                      <SelectItem key={key} value={key} className="text-white">
                        {info.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-zinc-300">Alias</Label>
                <Input
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  placeholder="e.g., Personal Vercel, Company Netlify"
                  className="bg-zinc-950 border-zinc-800 text-white"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  A friendly name to identify this integration
                </p>
              </div>
              <div>
                <Label className="text-zinc-300">
                  Access Token {!editingIntegration && "*"}
                </Label>
                <Input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={
                    editingIntegration
                      ? "Leave empty to keep current token"
                      : "Enter your access token"
                  }
                  className="bg-zinc-950 border-zinc-800 text-white font-mono"
                />
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={PROVIDER_INFO[provider].getTokenUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1"
                  >
                    Get Token <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={handleCloseDialog} 
                className="border-zinc-700"
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit} 
                className="bg-purple-600 hover:bg-purple-700"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {editingIntegration ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  editingIntegration ? "Update" : "Create"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Connected Integrations */}
      {integrations.length > 0 && (
        <div className="space-y-4">
          {Object.entries(groupedIntegrations).map(([providerKey, providerIntegrations]) => {
            const info = PROVIDER_INFO[providerKey as Integration["provider"]];
            return (
              <div key={providerKey} className="space-y-2">
                <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wide">
                  {info.name}
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {providerIntegrations.map((integration) => (
                    <Card
                      key={integration.id}
                      className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors"
                    >
                      <CardHeader className="flex flex-row items-center gap-4 pb-3">
                        <div
                          className={`w-10 h-10 rounded-lg ${info.bgColor} flex items-center justify-center text-white text-lg`}
                        >
                          {info.icon}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white text-base">{integration.alias}</CardTitle>
                          <CardDescription className="text-zinc-500 text-xs">
                            Token ending in {maskToken(integration.encrypted_token)}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        </div>
                      </CardHeader>
                      <CardFooter className="pt-3 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDialog(integration)}
                          className="flex-1 border-zinc-700"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeletingId(integration.id);
                            setDeletingIntegration(integration);
                            setDeleteDialogOpen(true);
                          }}
                          className="border-red-900/50 text-red-400 hover:bg-red-900/20 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Available Providers (Not Connected) */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wide">
          Available Providers
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(PROVIDER_INFO).map(([providerKey, info]) => {
            const hasIntegration = integrations.some((i) => i.provider === providerKey);
            if (hasIntegration) return null;

            return (
              <Card
                key={providerKey}
                className="bg-zinc-900/50 border-zinc-800 opacity-75 hover:opacity-100 transition-opacity"
              >
                <CardHeader className="flex flex-row items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg ${info.bgColor} flex items-center justify-center text-white text-lg`}
                  >
                    {info.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-base">{info.name}</CardTitle>
                    <CardDescription className="text-zinc-500 text-xs">Not connected</CardDescription>
                  </div>
                </CardHeader>
                <CardFooter>
                  <Button
                    size="sm"
                    onClick={() => {
                      setProvider(providerKey as Integration["provider"]);
                      setAlias("");
                      setToken("");
                      setEditingIntegration(null);
                      setDialogOpen(true);
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    Connect
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Integration?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the integration "{deletingIntegration?.alias}". 
              After deletion, you can immediately register a new token for the same provider.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
              onClick={() => {
                setDeletingId(null);
                setDeletingIntegration(null);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white border-0"
            >
              Delete & Re-register
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

