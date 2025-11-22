import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, MapPin, Calendar, DollarSign, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select(`
          *,
          schemes (name, description),
          districts (name),
          facilities (name, type, latitude, longitude, address),
          fund_allocations (amount_allocated, financial_year, sanction_order_no),
          expenditures (amount, date, description, payment_ref_no),
          milestones (
            id, 
            name, 
            description, 
            target_date, 
            status, 
            weightage,
            milestone_updates (
              physical_progress_pct,
              remarks,
              created_at,
              profiles (name)
            )
          ),
          anomalies (type, description, severity, status, detected_at)
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const totalAllocated = project?.fund_allocations?.reduce((sum: number, a: any) => sum + Number(a.amount_allocated), 0) || 0;
  const totalSpent = project?.expenditures?.reduce((sum: number, e: any) => sum + Number(e.amount), 0) || 0;
  const utilizationRate = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  const completedMilestones = project?.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = project?.milestones?.length || 0;
  const physicalProgress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Project not found</p>
        <Button onClick={() => navigate("/dashboard/projects")} className="mt-4">
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/projects")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      {/* Project Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{project.name}</CardTitle>
              <CardDescription>{project.description}</CardDescription>
            </div>
            <Badge variant={project.status === 'completed' ? 'success' : project.status === 'delayed' ? 'warning' : 'default'}>
              {project.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{project.districts?.name}</span>
          </div>
          {project.facilities && (
            <div className="text-sm">
              <span className="font-medium">{project.facilities.type}</span> - {project.facilities.name}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{new Date(project.start_date).toLocaleDateString('en-IN')}</span>
            {project.end_date && <> - {new Date(project.end_date).toLocaleDateString('en-IN')}</>}
          </div>
          <div>
            <Badge variant="outline">{project.schemes?.name}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Financial Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Allocated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAllocated)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSpent)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{utilizationRate.toFixed(1)}%</div>
            <Progress value={utilizationRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Physical Progress</CardTitle>
          <CardDescription>{completedMilestones} of {totalMilestones} milestones completed</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={physicalProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle>Milestones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {project.milestones?.map((milestone: any) => (
              <div key={milestone.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium">{milestone.name}</h4>
                  <Badge variant={
                    milestone.status === 'completed' ? 'success' : 
                    milestone.status === 'delayed' ? 'warning' : 
                    'secondary'
                  }>
                    {milestone.status === 'completed' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                    {milestone.status === 'delayed' && <AlertTriangle className="h-3 w-3 mr-1" />}
                    {milestone.status === 'in_progress' && <Clock className="h-3 w-3 mr-1" />}
                    {milestone.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{milestone.description}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Target: {new Date(milestone.target_date).toLocaleDateString('en-IN')}</span>
                  <span>Weightage: {milestone.weightage}%</span>
                </div>
                {milestone.milestone_updates?.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm font-medium mb-2">Latest Update:</p>
                    <div className="text-sm space-y-1">
                      <div>Progress: {milestone.milestone_updates[0].physical_progress_pct}%</div>
                      {milestone.milestone_updates[0].remarks && (
                        <div className="text-muted-foreground">{milestone.milestone_updates[0].remarks}</div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        Updated {new Date(milestone.milestone_updates[0].created_at).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Anomalies */}
      {project.anomalies && project.anomalies.length > 0 && (
        <Card className="border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Anomalies Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {project.anomalies.map((anomaly: any, idx: number) => (
                <div key={idx} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between mb-1">
                    <span className="font-medium capitalize">{anomaly.type.replace('_', ' ')}</span>
                    <Badge variant={anomaly.severity === 'critical' ? 'destructive' : 'warning'}>
                      {anomaly.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{anomaly.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Detected: {new Date(anomaly.detected_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProjectDetail;
