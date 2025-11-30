import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { FolderKanban, Rocket, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/Logo";
import { supabase } from "@/utils/supabase/client";

const menuItems = [
  { title: "Projects", url: "/dashboard", icon: FolderKanban },
  { title: "Deployments", url: "/dashboard/deployments", icon: Rocket },
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

export const Sidebar = () => {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const getUserInitials = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name;
    }
    if (user?.user_metadata?.user_name) {
      return user.user_metadata.user_name;
    }
    if (user?.email) {
      return user.email.split("@")[0];
    }
    return "User";
  };

  const getUserEmail = () => {
    return user?.email || "No email";
  };

  return (
    <aside className="w-full h-screen glass-card border-r border-border/50 flex flex-col">
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
            <Logo size={56} className="w-full h-full" />
          </div>
          <h1 className="text-2xl font-bold text-gradient">DeployVibe</h1>
        </div>
      </div>

      <Separator className="bg-border/50" />

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
            activeClassName="bg-primary/10 text-primary border border-primary/20"
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.title}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border/50">
        <div 
          className="flex items-center gap-3 p-3 rounded-lg glass hover:bg-muted/30 transition-colors cursor-pointer"
          onClick={() => navigate("/dashboard/settings")}
        >
          <Avatar className="w-10 h-10 border-2 border-primary/20">
            <AvatarImage
              src={user?.user_metadata?.avatar_url}
              alt={getUserDisplayName()}
            />
            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xs">
              {user ? getUserInitials() : <User className="w-5 h-5" />}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {user ? getUserDisplayName() : "Loading..."}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user ? getUserEmail() : "..."}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
