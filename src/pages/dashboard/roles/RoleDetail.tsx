import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Shield, Users, CheckCircle, FileText } from "lucide-react";
import { mockRoles } from "@/data/mockData";

const permissionLabels: Record<string, string> = {
  users_read: "Voir les utilisateurs",
  users_write: "Gérer les utilisateurs",
  roles_read: "Voir les rôles",
  roles_write: "Gérer les rôles",
  iot_read: "Voir les objets IoT",
  iot_write: "Gérer les objets IoT",
  data_read: "Voir les données",
  data_export: "Exporter les données",
  alerts_read: "Voir les alertes",
  alerts_write: "Gérer les alertes",
  settings_read: "Voir les paramètres",
  settings_write: "Modifier les paramètres",
};

export default function RoleDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const role = mockRoles.find(r => r.id === id);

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
              <Button variant="destructive">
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
                <h2 className="text-2xl font-bold">{role.name}</h2>
                <p className="text-muted-foreground">{role.id}</p>
              </div>
            </div>

            {/* Description */}
            <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
              <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="font-medium">{role.description}</p>
              </div>
            </div>

            {/* Users count */}
            <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
              <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Utilisateurs avec ce rôle</p>
                <p className="font-medium">{role.userCount} utilisateur(s)</p>
              </div>
            </div>

            {/* Permissions */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Permissions ({role.permissions?.length || 0})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {role.permissions?.map((permId) => (
                  <div key={permId} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    <span>{permissionLabels[permId] || permId}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
