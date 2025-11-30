import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { supabase } from "@/utils/supabase/client";

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        // TODO: 실제 DB에서 프로젝트 목록 fetch
        // const { data, error } = await supabase
        //   .from('projects')
        //   .select('*')
        //   .order('created_at', { ascending: false });

        // if (error) throw error;
        // setProjects(data || []);

        // 임시 빈 배열
        setProjects([]);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center py-16">
          <div className="text-muted-foreground">Loading projects...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-2">
            Manage your deployed applications.
          </p>
        </div>
        <Link to="/dashboard/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> New Project
          </Button>
        </Link>
      </div>

      {/* Project Grid */}
      {projects.length === 0 ? (
        // Empty State
        <Card className="border-dashed border-2 bg-muted/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-background p-4 rounded-full mb-4 ring-1 ring-border">
              <Github className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No projects yet</h3>
            <p className="text-muted-foreground max-w-sm mt-2 mb-6">
              Connect a GitHub repository to deploy your first Vibe Coding
              project.
            </p>
            <Link to="/dashboard/new">
              <Button>Deploy First Project</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Project Cards will go here */}
          {projects.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
                <CardDescription>{project.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Project details */}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

