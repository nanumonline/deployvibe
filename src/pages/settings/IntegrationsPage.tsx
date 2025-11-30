import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, CheckCircle2, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddIntegrationDialog } from "@/components/integrations/AddIntegrationDialog";
import { getIntegrations, deleteIntegration, type Integration } from "@/utils/integrations";
import { supabase } from "@/utils/supabase/client";
import { useNotifications } from "@/contexts/NotificationContext";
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

const PROVIDER_ICONS: Record<string, string> = {
  vercel: "▲",
  netlify: "N",
  cloudflare: "☁",
  github_secondary: "●",
};

const PROVIDER_BG_COLORS: Record<string, string> = {
  vercel: "bg-white",
  netlify: "bg-[#00C7B7]",
  cloudflare: "bg-orange-500",
  github_secondary: "bg-gray-500",
};

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { notify } = useNotifications();

  // 데이터 로드
  const fetchIntegrations = async () => {
    setLoading(true);
    try {
      // 사용자 확인
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      const result = await getIntegrations();
      if (result.error) {
        notify("error", "Error", result.error);
        setIntegrations([]);
      } else {
        setIntegrations(result.integrations || []);
      }
    } catch (error: any) {
      console.error("Error fetching integrations:", error);
      notify("error", "Error", "Failed to load integrations.");
      setIntegrations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleDelete = async () => {
    if (!deletingId) return;

    const result = await deleteIntegration(deletingId);
    if (result.error) {
      notify("error", "Delete Failed", result.error);
    } else {
      notify("success", "Integration Deleted", "Integration has been deleted successfully.");
      fetchIntegrations(); // 목록 갱신
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="p-8 max-w-5xl mx-auto">
        <div className="flex justify-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Integrations</h1>
          <p className="text-zinc-400 mt-2">Manage your deployment provider keys securely.</p>
        </div>
        {/* Callback을 통해 추가 후 자동 갱신 */}
        <AddIntegrationDialog onSuccess={fetchIntegrations} />
      </div>

      {integrations.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-zinc-800 rounded-xl bg-zinc-900/30">
          <p className="text-zinc-500 mb-4">No integrations connected yet.</p>
          <AddIntegrationDialog onSuccess={fetchIntegrations} />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {integrations.map((item) => (
            <Card
              key={item.id}
              className="bg-zinc-900 border-zinc-800 flex flex-col justify-between hover:border-zinc-700 transition-colors"
            >
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-black ${
                      PROVIDER_BG_COLORS[item.provider] || "bg-zinc-700"
                    }`}
                  >
                    {PROVIDER_ICONS[item.provider] || "?"}
                  </div>
                  <div>
                    <CardTitle className="text-base text-white">{item.alias}</CardTitle>
                    <CardDescription className="capitalize text-zinc-500">
                      {item.provider.replace("_", " ")}
                    </CardDescription>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="text-green-500 border-green-500/30 bg-green-500/10"
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                </Badge>
              </CardHeader>
              <CardContent className="text-xs text-zinc-500 font-mono py-4">
                Encrypted & Secured
              </CardContent>
              <CardFooter className="pt-0 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openDeleteDialog(item.id)}
                  className="text-red-500 hover:text-red-400 hover:bg-red-900/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Integration?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the integration and you
              will need to reconnect it to use it for deployments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white border-0"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

