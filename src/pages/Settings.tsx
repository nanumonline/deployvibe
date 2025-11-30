import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Github, Database, Cloud, Globe, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Integration {
  id: string;
  name: string;
  icon: React.ReactNode;
  connected: boolean;
  apiKey: string;
  description: string;
}

const Settings = () => {
  const { toast } = useToast();
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: "github",
      name: "GitHub",
      icon: <Github className="w-5 h-5" />,
      connected: true,
      apiKey: "ghp_xxxxxxxxxxxxx",
      description: "Connect your GitHub account to sync repositories",
    },
    {
      id: "supabase",
      name: "Supabase",
      icon: <Database className="w-5 h-5" />,
      connected: false,
      apiKey: "",
      description: "Backend database and authentication",
    },
    {
      id: "vercel",
      name: "Vercel",
      icon: <Cloud className="w-5 h-5" />,
      connected: true,
      apiKey: "vercel_xxxxxxxxxxxxx",
      description: "Deploy your projects to Vercel",
    },
    {
      id: "hostinger",
      name: "Hostinger (Domain)",
      icon: <Globe className="w-5 h-5" />,
      connected: false,
      apiKey: "",
      description: "Manage custom domains and DNS",
    },
  ]);

  const toggleApiKeyVisibility = (id: string) => {
    setShowApiKeys((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleApiKeyChange = (id: string, value: string) => {
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? { ...integration, apiKey: value }
          : integration
      )
    );
  };

  const handleConnect = (id: string) => {
    const integration = integrations.find((i) => i.id === id);
    if (!integration?.apiKey) {
      toast({
        title: "Error",
        description: "Please enter an API key",
        variant: "destructive",
      });
      return;
    }

    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? { ...integration, connected: true }
          : integration
      )
    );

    toast({
      title: "Connected!",
      description: `Successfully connected to ${integration.name}`,
    });
  };

  const handleDisconnect = (id: string) => {
    const integration = integrations.find((i) => i.id === id);
    
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? { ...integration, connected: false, apiKey: "" }
          : integration
      )
    );

    toast({
      title: "Disconnected",
      description: `Disconnected from ${integration?.name}`,
    });
  };

  return (
    <div className="flex-1 p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your integrations and API keys
        </p>
      </div>

      <div className="space-y-6">
        {integrations.map((integration) => (
          <Card key={integration.id} className="glass-card p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {integration.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{integration.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {integration.description}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={integration.connected ? "default" : "outline"}
                  className={
                    integration.connected
                      ? "bg-success/10 text-success border-success/20"
                      : "bg-muted/10 text-muted-foreground border-border"
                  }
                >
                  {integration.connected ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Connected
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3 mr-1" />
                      Not Connected
                    </>
                  )}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor={`${integration.id}-key`}>API Key</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id={`${integration.id}-key`}
                      type={showApiKeys[integration.id] ? "text" : "password"}
                      value={integration.apiKey}
                      onChange={(e) =>
                        handleApiKeyChange(integration.id, e.target.value)
                      }
                      placeholder="Enter your API key..."
                      disabled={integration.connected}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => toggleApiKeyVisibility(integration.id)}
                    >
                      {showApiKeys[integration.id] ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {integration.connected ? (
                    <Button
                      variant="destructive"
                      onClick={() => handleDisconnect(integration.id)}
                    >
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleConnect(integration.id)}
                      className="gap-2"
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Settings;
