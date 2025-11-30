import { ProjectDashboard } from "@/components/ProjectDashboard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Your Projects</h2>
          <p className="text-muted-foreground">
            Manage and monitor your deployed applications
          </p>
        </div>
        <Button
          onClick={() => navigate("/wizard")}
          className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Project
        </Button>
      </div>

      <ProjectDashboard />
    </div>
  );
};

export default Index;
