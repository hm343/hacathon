import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Search, BarChart3 } from "lucide-react";

interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
  scheme_id?: string;
  facility_id?: string;
  district_id?: string;
  start_date?: string;
  end_date?: string;
  total_grant_amount?: number;
  created_at: string;
}

interface District {
  id: string;
  name: string;
  state?: string;
  population?: number;
  created_at: string;
}

const AdminDashboard = () => {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isDistrictDialogOpen, setIsDistrictDialogOpen] = useState(false);
  
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    status: "planned",
    district_id: "",
    scheme_id: "",
    start_date: "",
    end_date: "",
  });

  const [districtForm, setDistrictForm] = useState({
    name: "",
    state: "",
    population: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch projects
      const { data: projectsData } = await supabase
        .from("projects")
        .select("*");
      
      // Fetch districts
      const { data: districtsData } = await supabase
        .from("districts")
        .select("*");

      setProjects(projectsData || []);
      setDistricts(districtsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async () => {
    if (!projectForm.name) {
      toast({
        title: "Error",
        description: "Project name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("projects").insert({
        name: projectForm.name,
        description: projectForm.description,
        status: projectForm.status,
        district_id: projectForm.district_id || null,
        start_date: projectForm.start_date || null,
        end_date: projectForm.end_date || null,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Project added successfully",
      });

      setProjectForm({ 
        name: "", 
        description: "", 
        status: "planned", 
        district_id: "",
        scheme_id: "",
        start_date: "",
        end_date: "",
      });
      setIsProjectDialogOpen(false);
      fetchData();
    } catch (error: any) {
      console.error("Error adding project:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add project",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Project deleted successfully",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleAddDistrict = async () => {
    if (!districtForm.name) {
      toast({
        title: "Error",
        description: "District name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("districts").insert({
        name: districtForm.name,
        state: districtForm.state,
        population: districtForm.population ? parseInt(districtForm.population) : null,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "District added successfully",
      });

      setDistrictForm({ name: "", state: "", population: "" });
      setIsDistrictDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteDistrict = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this district?")) return;

    try {
      const { error } = await supabase.from("districts").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "District deleted successfully",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const filteredProjects = projects.filter(
    (project) =>
      project.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDistricts = districts.filter(
    (district) =>
      district.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      district.state?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Tabs defaultValue="projects" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="projects" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Projects</span>
          </TabsTrigger>
          <TabsTrigger value="districts" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Districts</span>
          </TabsTrigger>
        </TabsList>

        {/* Projects Tab */}
        <TabsContent value="projects" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Projects Management</CardTitle>
                  <CardDescription>Manage all health infrastructure projects</CardDescription>
                </div>
                <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Project
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Project</DialogTitle>
                      <DialogDescription>Create a new health infrastructure project</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="project-name">Project Name</Label>
                        <Input
                          id="project-name"
                          value={projectForm.name}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, name: e.target.value })
                          }
                          placeholder="e.g., Hospital Construction"
                        />
                      </div>
                      <div>
                        <Label htmlFor="project-desc">Description</Label>
                        <Input
                          id="project-desc"
                          value={projectForm.description}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, description: e.target.value })
                          }
                          placeholder="Project description"
                        />
                      </div>
                      <div>
                        <Label htmlFor="project-status">Status</Label>
                        <select
                          id="project-status"
                          value={projectForm.status}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, status: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        >
                          <option value="planned">Planned</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                          <option value="delayed">Delayed</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </div>
                      <Button onClick={handleAddProject} className="w-full">
                        Add Project
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-md"
                />
              </div>

              {loading ? (
                <div className="text-center py-8">Loading projects...</div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Project Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProjects.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            No projects found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredProjects.map((project) => (
                          <TableRow key={project.id}>
                            <TableCell className="font-medium">{project.name}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {project.description || "-"}
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                project.status === "ongoing"
                                  ? "bg-blue-100 text-blue-700"
                                  : project.status === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : project.status === "delayed"
                                  ? "bg-red-100 text-red-700"
                                  : project.status === "planned"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}>
                                {project.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(project.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteProject(project.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Districts Tab */}
        <TabsContent value="districts" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Districts Management</CardTitle>
                  <CardDescription>Manage districts and regions</CardDescription>
                </div>
                <Dialog open={isDistrictDialogOpen} onOpenChange={setIsDistrictDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add District
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New District</DialogTitle>
                      <DialogDescription>Create a new district entry</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="district-name">District Name</Label>
                        <Input
                          id="district-name"
                          value={districtForm.name}
                          onChange={(e) =>
                            setDistrictForm({ ...districtForm, name: e.target.value })
                          }
                          placeholder="e.g., Ahmedabad"
                        />
                      </div>
                      <div>
                        <Label htmlFor="district-state">State</Label>
                        <Input
                          id="district-state"
                          value={districtForm.state}
                          onChange={(e) =>
                            setDistrictForm({ ...districtForm, state: e.target.value })
                          }
                          placeholder="e.g., Gujarat"
                        />
                      </div>
                      <div>
                        <Label htmlFor="district-population">Population</Label>
                        <Input
                          id="district-population"
                          type="number"
                          value={districtForm.population}
                          onChange={(e) =>
                            setDistrictForm({ ...districtForm, population: e.target.value })
                          }
                          placeholder="Population (optional)"
                        />
                      </div>
                      <Button onClick={handleAddDistrict} className="w-full">
                        Add District
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search districts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-md"
                />
              </div>

              {loading ? (
                <div className="text-center py-8">Loading districts...</div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>District Name</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Population</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDistricts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            No districts found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredDistricts.map((district) => (
                          <TableRow key={district.id}>
                            <TableCell className="font-medium">{district.name}</TableCell>
                            <TableCell>{district.state || "-"}</TableCell>
                            <TableCell>
                              {district.population
                                ? district.population.toLocaleString()
                                : "-"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(district.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteDistrict(district.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
