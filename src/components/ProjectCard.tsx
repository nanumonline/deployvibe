import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { GitBranch, Clock, ExternalLink, RotateCw, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProjectCardProps {
  name: string;
  status: "running" | "building" | "failed" | "idle";
  framework: string;
  lastCommit: string;
  lastDeploy: string;
  url?: string;
  onRedeploy?: () => void;
  onDelete?: () => void;
}

const statusConfig = {
  running: {
    label: "Running",
    color: "bg-success/10 text-success border-success/20",
    icon: "🟢",
  },
  building: {
    label: "Building",
    color: "bg-warning/10 text-warning border-warning/20",
    icon: "🟡",
  },
  failed: {
    label: "Failed",
    color: "bg-destructive/10 text-destructive border-destructive/20",
    icon: "🔴",
  },
  idle: {
    label: "Idle",
    color: "bg-muted/10 text-muted-foreground border-muted/20",
    icon: "⚪",
  },
};

export const ProjectCard = ({
  name,
  status,
  framework,
  lastCommit,
  lastDeploy,
  url,
  onRedeploy,
  onDelete,
}: ProjectCardProps) => {
  const config = statusConfig[status];
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isRedeploying, setIsRedeploying] = useState(false);

  const handleRedeploy = async () => {
    setIsRedeploying(true);
    toast({
      title: "Redeploying...",
      description: `Starting redeployment for ${name}`,
    });

    // Simulate redeploy delay
    setTimeout(() => {
      setIsRedeploying(false);
      toast({
        title: "Deployment Started!",
        description: `${name} is being redeployed`,
      });
      onRedeploy?.();
    }, 1500);
  };

  const handleDelete = () => {
    toast({
      title: "Project Deleted",
      description: `${name} has been removed`,
      variant: "destructive",
    });
    onDelete?.();
    setShowDeleteDialog(false);
  };

  return (
    <>
      <Card className="glass-card p-6 hover-lift transition-all duration-300 group">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl">
              {config.icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {name}
              </h3>
              <p className="text-sm text-muted-foreground">{framework}</p>
            </div>
          </div>
          <Badge className={`${config.color} border`}>{config.label}</Badge>
        </div>

        <div className="space-y-2 mb-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <GitBranch className="w-4 h-4" />
            <span className="font-mono truncate">{lastCommit}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Deployed {lastDeploy}</span>
          </div>
        </div>

        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            onClick={handleRedeploy}
            disabled={isRedeploying || status === "building"}
          >
            <RotateCw className={`w-4 h-4 ${isRedeploying ? "animate-spin" : ""}`} />
            {isRedeploying ? "Redeploying..." : "Redeploy"}
          </Button>
          {url && (
            <Button size="sm" className="flex-1 bg-gradient-to-r from-primary to-secondary gap-2" asChild>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" />
                Visit
              </a>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone and will permanently remove the project and all its deployments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white border-0"
            >
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
