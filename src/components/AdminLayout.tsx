import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Shield, Users, Settings, LogOut, LayoutDashboard, FolderKanban, MapPin } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { User } from "@supabase/supabase-js";

const AdminLayout = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/admin/login");
        return;
      }

      // Check if user is admin
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profile?.role !== "admin") {
        navigate("/dashboard");
        return;
      }

      setUser(session.user);
    };

    checkAdmin();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/admin/login");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm border-l-4 border-l-red-600">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">System Administration</p>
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
        {/* Admin Navigation */}
        <nav className="mb-6">
          <div className="flex flex-wrap gap-2">
            <NavLink to="/admin/dashboard" end>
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
            <NavLink to="/admin/dashboard/projects">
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
            <NavLink to="/admin/dashboard/districts">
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
            <NavLink to="/admin/dashboard/users">
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <Users className="h-4 w-4" />
                  Users
                </Button>
              )}
            </NavLink>
            <NavLink to="/admin/dashboard/settings">
              {({ isActive }) => (
                <Button 
                  variant={isActive ? "default" : "ghost"} 
                  size="sm"
                  className="gap-2"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Button>
              )}
            </NavLink>
            <NavLink to="/dashboard">
              {({ isActive }) => (
                <Button 
                  variant="outline"
                  size="sm"
                  className="gap-2 ml-auto"
                >
                  Back to Dashboard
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

export default AdminLayout;
