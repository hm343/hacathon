import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

const Anomalies = () => {
  const { data: anomalies, isLoading } = useQuery({
    queryKey: ["anomalies"],
    queryFn: async () => {
      const { data } = await supabase
        .from("anomalies")
        .select("*, projects(name, districts(name))")
        .order("detected_at", { ascending: false });
      return data;
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[400px]"><p className="text-muted-foreground">Loading...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Anomalies</h2>
          <p className="text-muted-foreground">Detected issues requiring attention</p>
        </div>
        <Badge variant="warning" className="text-lg py-2 px-4">
          {anomalies?.filter((a: any) => a.status === 'open').length || 0} Open
        </Badge>
      </div>

      <div className="space-y-4">
        {anomalies?.map((anomaly: any) => (
          <Card key={anomaly.id} className="border-l-4 border-l-warning">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  {anomaly.type.replace('_', ' ').toUpperCase()}
                </CardTitle>
                <Badge variant={anomaly.severity === 'critical' ? 'destructive' : 'warning'}>
                  {anomaly.severity}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm">{anomaly.description}</p>
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <span>Project: {anomaly.projects?.name}</span>
                <span>•</span>
                <span>District: {anomaly.projects?.districts?.name}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Detected: {new Date(anomaly.detected_at).toLocaleDateString('en-IN')}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Anomalies;
