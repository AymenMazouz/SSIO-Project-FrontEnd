import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Shield, Loader2, Key } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { roleService } from "@/api/services/roleService";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import type { Role, Permission } from "@/api/types";

export default function RoleDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [role, setRole] = useState<Role | null>(null);
  const [rolePermissions, setRolePermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const roleData = await roleService.getById(id);
        setRole(roleData);
        
        // Fetch role's permissions
        try {
          const permsData = await roleService.getPermissions(id);
          setRolePermissions(permsData || []);
        } catch {
          setRolePermissions([]);
        }
      } catch (error: any) {
        toast({ 
          title: "Erreur", 
          description: error.response?.data?.message || "Impossible de charger le rôle", 
          variant: "destructive" 
        });
        navigate("/dashboard/roles");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!role) return;
    
    try {
      setIsDeleting(true);
      await roleService.delete(role.id);
      toast({ title: "Succès", description: "Rôle supprimé avec succès" });
      navigate("/dashboard/roles");
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de supprimer le rôle", 
        variant: "destructive" 
      });
    } finally {
      setIsDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Chargement...">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!role) {
    return (
      <DashboardLayout title="Rôle non trouvé">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Le rôle demandé n'existe pas.</p>
          <Button onClick={() => navigate("/dashboard/roles")} className="mt-4">
            Retour à la liste
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Détails du rôle">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/roles")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Informations du rôle</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/dashboard/roles/edit/${role.id}`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </Button>
              <Button 
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Header */}
            <div className="flex items-center gap-6 pb-6 border-b">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{role.name || role.role_id}</h2>
                <p className="text-muted-foreground">{role.id}</p>
                {role.is_internal && (
                  <Badge variant="secondary" className="mt-2">Rôle interne</Badge>
                )}
              </div>
            </div>

            {/* Permissions Section - Read Only */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Permissions ({rolePermissions.length})
                </h3>
                <p className="text-xs text-muted-foreground">
                  Modifier via le formulaire d'édition
                </p>
              </div>

              {/* Permissions List - Read Only */}
              <div className="p-4 bg-muted/50 rounded-lg border border-dashed">
                {rolePermissions.length === 0 ? (
                  <p className="text-muted-foreground text-center text-sm italic">
                    Aucune permission assignée à ce rôle
                  </p>
                ) : (
                  <div className="space-y-2">
                    {rolePermissions.map((perm) => (
                      <div 
                        key={perm.id} 
                        className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                      >
                        <Badge variant="outline" className="bg-muted text-muted-foreground">
                          {perm.action}
                        </Badge>
                        <div>
                          <p className="font-medium text-muted-foreground">{perm.name}</p>
                          <p className="text-sm text-muted-foreground/70">{perm.resource}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer le rôle"
        description={`Êtes-vous sûr de vouloir supprimer le rôle "${role.name || role.id}" ? Cette action est irréversible.`}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
}
