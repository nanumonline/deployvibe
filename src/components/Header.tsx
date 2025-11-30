import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Github } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Logo } from "@/components/Logo";

const routeTitles: Record<string, string> = {
  "/projects": "Projects",
  "/deployments": "Deployments",
  "/settings": "Settings",
  "/wizard": "New Project",
};

export const Header = () => {
  const location = useLocation();
  const title = routeTitles[location.pathname] || "Dashboard";

  return (
    <header className="h-16 glass-card border-b border-border/50 flex items-center justify-between px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
          <Logo size={40} className="w-full h-full" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      </div>

      {/* GitHub Status */}
      <div className="flex items-center gap-3">
        <Badge className="glass border-success/20 text-success hover:bg-success/10">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          GitHub Connected
        </Badge>
        <div className="w-10 h-10 rounded-lg glass flex items-center justify-center hover:bg-muted/30 transition-colors cursor-pointer">
          <Github className="w-5 h-5 text-foreground" />
        </div>
      </div>
    </header>
  );
};
