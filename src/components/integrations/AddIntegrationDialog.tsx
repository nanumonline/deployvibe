import { useState } from "react";
import { Plus, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { createIntegration, type CreateIntegrationParams } from "@/utils/integrations";
import { useNotifications } from "@/contexts/NotificationContext";

const PROVIDER_INFO = {
  vercel: {
    name: "Vercel",
    getTokenUrl: "https://vercel.com/account/tokens",
  },
  netlify: {
    name: "Netlify",
    getTokenUrl: "https://app.netlify.com/user/applications#personal-access-tokens",
  },
  cloudflare: {
    name: "Cloudflare",
    getTokenUrl: "https://dash.cloudflare.com/profile/api-tokens",
  },
  github_secondary: {
    name: "GitHub (Secondary)",
    getTokenUrl: "https://github.com/settings/tokens",
  },
} as const;

interface AddIntegrationDialogProps {
  onSuccess?: () => void;
}

export function AddIntegrationDialog({ onSuccess }: AddIntegrationDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<CreateIntegrationParams["provider"]>("vercel");
  const [alias, setAlias] = useState("");
  const [token, setToken] = useState("");
  const { notify } = useNotifications();

  const handleSubmit = async () => {
    if (!alias.trim()) {
      notify("error", "Validation Error", "Please enter an alias for this integration.");
      return;
    }

    if (!token.trim()) {
      notify("error", "Validation Error", "Please enter an access token.");
      return;
    }

    setLoading(true);
    try {
      const result = await createIntegration({
        provider,
        alias: alias.trim(),
        token: token.trim(),
      });

      if (result.error) {
        notify("error", "Creation Failed", result.error);
      } else {
        notify("success", "Integration Created", "Integration has been created successfully.");
        setOpen(false);
        setAlias("");
        setToken("");
        // Callback을 통해 부모 컴포넌트에서 목록 갱신
        onSuccess?.();
      }
    } catch (error: any) {
      console.error("Error creating integration:", error);
      notify("error", "Error", error.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading) {
      setOpen(newOpen);
      if (!newOpen) {
        // Dialog가 닫힐 때 폼 초기화
        setAlias("");
        setToken("");
        setProvider("vercel");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Provider
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Add Deployment Provider</DialogTitle>
          <DialogDescription>
            Enter your API Token. We encrypt it before storage.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label className="text-zinc-300">Provider</Label>
            <Select
              value={provider}
              onValueChange={(value) => setProvider(value as CreateIntegrationParams["provider"])}
            >
              <SelectTrigger className="bg-zinc-950 border-zinc-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                {Object.entries(PROVIDER_INFO).map(([key, info]) => (
                  <SelectItem key={key} value={key}>
                    {info.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label className="text-zinc-300">Alias (Name)</Label>
            <Input
              placeholder="e.g. My Personal Vercel"
              className="bg-zinc-950 border-zinc-800"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-zinc-300">API Token</Label>
            <Input
              type="password"
              placeholder="Paste your token here..."
              className="bg-zinc-950 border-zinc-800"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={loading}
            />
            <p className="text-[10px] text-zinc-500">
              Get token at:{" "}
              <a
                href={PROVIDER_INFO[provider].getTokenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 hover:underline inline-flex items-center gap-1"
              >
                {PROVIDER_INFO[provider].name} Dashboard
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={loading}
            className="border-zinc-700"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Integration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

