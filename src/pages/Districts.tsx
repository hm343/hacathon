import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

const Districts = () => {
  const { data: districts, isLoading } = useQuery({
    queryKey: ["districts-detail"],
    queryFn: async () => {
      const { data: districtsData } = await supabase.from("districts").select("*");
      const { data: projectsData } = await supabase.from("projects").select("district_id, total_grant_amount");
      
      return districtsData?.map(district => {
        const districtProjects = projectsData?.filter(p => p.district_id === district.id) || [];
        const totalProjects = districtProjects.length;
        const totalGrant = districtProjects.reduce((sum, p) => sum + Number(p.total_grant_amount), 0);
        
        return { ...district, totalProjects, totalGrant };
      });
    },
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[400px]"><p className="text-muted-foreground">Loading...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Districts</h2>
        <p className="text-muted-foreground">Health infrastructure across Gujarat districts</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {districts?.map((district: any) => (
          <Card key={district.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                {district.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Projects:</span>
                <Badge variant="secondary">{district.totalProjects}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Grant:</span>
                <span className="text-sm font-medium">{formatCurrency(district.totalGrant)}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Districts;
