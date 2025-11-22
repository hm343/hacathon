import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Building2, LayoutDashboard, FolderKanban, MapPin, AlertTriangle, LogOut } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { User } from "@supabase/supabase-js";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/");
        return;
      }
      setUser(session.user);
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">NHM Fund Monitor</h1>
              <p className="text-xs text-muted-foreground">Gujarat Health Projects</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Navigation */}
        <nav className="mb-6">
          <div className="flex flex-wrap gap-2">
            <NavLink to="/dashboard" end>
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              )}
            </NavLink>
            <NavLink to="/dashboard/projects">
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <FolderKanban className="h-4 w-4" />
                  Projects
                </Button>
              )}
            </NavLink>
            <NavLink to="/dashboard/districts">
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <MapPin className="h-4 w-4" />
                  Districts
                </Button>
              )}
            </NavLink>
            <NavLink to="/dashboard/anomalies">
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Anomalies
                </Button>
              )}
            </NavLink>
          </div>
        </nav>

        {/* Page Content */}
        <Outlet />
      </div>
    </div>
  );
};

export default DashboardLayout;
