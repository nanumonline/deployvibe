import { Link } from "react-router-dom";
import { Github, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface ProjectHeaderProps {
  project: any;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function ProjectHeader({ project, onRefresh, refreshing = false }: ProjectHeaderProps) {
  const githubActionsUrl = `https://github.com/${project.repo_owner}/${project.repo_name}/actions`;

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span className="text-zinc-300">{project.name}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3 text-white">
            {project.name}
            <Badge variant="outline" className="border-purple-500/50 text-purple-400 bg-purple-500/10">
              {project.framework}
            </Badge>
          </h1>
        </div>
        <div className="flex gap-3">
          <Link to={project.repo_url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-zinc-800">
              <Github className="w-4 h-4 mr-2" /> Repository
            </Button>
          </Link>
          <Link to={githubActionsUrl} target="_blank" rel="noopener noreferrer">
            <Button className="bg-white text-black hover:bg-zinc-200">
              Check Build Status <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          {onRefresh && (
            <Button variant="outline" onClick={onRefresh} disabled={refreshing} className="border-zinc-800">
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        </div>
      </div>
      <Separator className="bg-zinc-800" />
    </>
  );
}

