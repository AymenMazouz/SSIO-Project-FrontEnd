import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  User, 
  Mail, 
  Shield, 
  Loader2,
  CheckCircle,
  XCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { userService } from "@/api/services/userService";
import type { UserDetails, Role } from "@/api/types";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";

export default function UserDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [user, setUser] = useState<UserDetails | null>(null);
  const [userRoles, setUserRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      
      // Fetch user data first
      const userData = await userService.getById(id);
      console.log('User data:', userData);
      setUser(userData);
      
      // Try to fetch roles, but don't fail if they error
      try {
        const rolesData = await userService.getRoles(id);
        console.log('User roles data:', rolesData);
        setUserRoles(rolesData || []);
      } catch (rolesError) {
        console.error('Error fetching user roles:', rolesError);
        setUserRoles([]);
      }
      
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast({ title: "Erreur", description: "Impossible de charger l'utilisateur", variant: "destructive" });
      navigate("/dashboard/users");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    
    try {
      setIsDeleting(true);
      await userService.delete(id);
      toast({ title: "Succès", description: "Utilisateur supprimé avec succès" });
      navigate("/dashboard/users");
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de supprimer l'utilisateur", variant: "destructive" });
    } finally {
      setIsDeleting(false);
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

  if (!user) {
    return (
      <DashboardLayout title="Utilisateur non trouvé">
        <div className="text-center py-12">
          <p className="text-muted-foreground">L'utilisateur demandé n'existe pas.</p>
          <Button onClick={() => navigate("/dashboard/users")} className="mt-4">
            Retour à la liste
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Détails de l'utilisateur">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/users")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Informations de l'utilisateur</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/dashboard/users/edit/${user.id}`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </Button>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Header with avatar */}
            <div className="flex items-center gap-6 pb-6 border-b">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-12 w-12 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{user.username}</h2>
                <p className="text-muted-foreground font-mono text-sm">{user.id}</p>
                <div className="mt-2 flex items-center gap-2">
                  {user.enabled ? (
                    <Badge variant="default" className="bg-green-500">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Actif
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="mr-1 h-3 w-3" />
                      Inactif
                    </Badge>
                  )}
                  {user.admin && (
                    <Badge variant="secondary">Admin</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Nom d'utilisateur</p>
                  <p className="font-medium">{user.username}</p>
                </div>
              </div>
            </div>

            {/* Roles section - Read only */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Rôles assignés
                </h3>
                <p className="text-xs text-muted-foreground">
                  Modifier via le formulaire d'édition
                </p>
              </div>
              
              {/* Current roles - Read only display */}
              <div className="flex flex-wrap gap-2 p-4 bg-muted/50 rounded-lg border border-dashed">
                {userRoles.length > 0 ? (
                  userRoles.map((role) => (
                    <Badge 
                      key={role.id} 
                      variant="outline" 
                      className="px-3 py-1 text-sm bg-muted text-muted-foreground"
                    >
                      {role.role_id || role.name}
                    </Badge>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm italic">Aucun rôle assigné</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <DeleteConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="Supprimer l'utilisateur"
          description={`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.username}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
        />
      </div>
    </DashboardLayout>
  );
}
