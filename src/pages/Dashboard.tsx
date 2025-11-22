import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, FolderKanban, AlertTriangle, MapPin } from "lucide-react";

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [
        { data: projects, count: totalProjects },
        { data: allocations },
        { data: expenditures },
        { data: anomalies },
        { data: districts }
      ] = await Promise.all([
        supabase.from("projects").select("*", { count: "exact" }),
        supabase.from("fund_allocations").select("amount_allocated"),
        supabase.from("expenditures").select("amount"),
        supabase.from("anomalies").select("*", { count: "exact" }).eq("status", "open"),
        supabase.from("districts").select("id, name")
      ]);

      const totalAllocated = allocations?.reduce((sum, a) => sum + Number(a.amount_allocated), 0) || 0;
      const totalSpent = expenditures?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const utilizationRate = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

      const ongoingProjects = projects?.filter(p => p.status === 'ongoing').length || 0;
      const completedProjects = projects?.filter(p => p.status === 'completed').length || 0;
      const delayedProjects = projects?.filter(p => p.status === 'delayed').length || 0;

      return {
        totalProjects: totalProjects || 0,
        totalAllocated,
        totalSpent,
        utilizationRate,
        openAnomalies: anomalies?.length || 0,
        totalDistricts: districts?.length || 0,
        ongoingProjects,
        completedProjects,
        delayedProjects,
        projects,
        districts
      };
    },
  });

  const projectStatusData = [
    { name: "Ongoing", value: stats?.ongoingProjects || 0, color: "hsl(var(--primary))" },
    { name: "Completed", value: stats?.completedProjects || 0, color: "hsl(var(--success))" },
    { name: "Delayed", value: stats?.delayedProjects || 0, color: "hsl(var(--warning))" },
  ];

  const districtData = stats?.districts?.slice(0, 5).map((d: any) => ({
    name: d.name,
    projects: stats?.projects?.filter((p: any) => p.district_id === d.id).length || 0,
  })) || [];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProjects}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.ongoingProjects} ongoing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Allocated</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.totalAllocated || 0)}</div>
            <p className="text-xs text-success flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              Across all schemes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Utilization Rate</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.utilizationRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatCurrency(stats?.totalSpent || 0)} spent
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Open Anomalies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stats?.openAnomalies}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project Status Distribution</CardTitle>
            <CardDescription>Current status of all projects</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={projectStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Districts by Projects</CardTitle>
            <CardDescription>Number of projects per district</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={districtData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="projects" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Quick District Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            District Overview
          </CardTitle>
          <CardDescription>All districts in Gujarat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {stats?.districts?.map((district: any) => (
              <Badge key={district.id} variant="secondary" className="text-sm py-1 px-3">
                {district.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
