import { ProjectCard } from "./ProjectCard";

const mockProjects = [
  {
    name: "my-saas-app",
    status: "running" as const,
    framework: "Next.js 14 (App Router)",
    lastCommit: "feat: Add user dashboard",
    lastDeploy: "2m ago",
    url: "https://my-saas-app.vercel.app",
  },
  {
    name: "blog-platform",
    status: "building" as const,
    framework: "Next.js + Supabase",
    lastCommit: "fix: Database connection",
    lastDeploy: "45s ago",
  },
  {
    name: "portfolio-site",
    status: "idle" as const,
    framework: "React + Vite",
    lastCommit: "chore: Update dependencies",
    lastDeploy: "3d ago",
    url: "https://portfolio.example.com",
  },
];

export const ProjectDashboard = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mockProjects.map((project) => (
        <ProjectCard key={project.name} {...project} />
      ))}
    </div>
  );
};
