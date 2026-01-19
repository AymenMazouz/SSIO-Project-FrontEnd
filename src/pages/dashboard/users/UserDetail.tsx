import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, User, Mail, Building, Shield, Calendar } from "lucide-react";
import { mockUsers } from "@/data/mockData";

export default function UserDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const user = mockUsers.find(u => u.id === id);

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
      <div className="max-w-5xl mx-auto">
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
              <Button variant="destructive">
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
                <h2 className="text-2xl font-bold">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-muted-foreground">{user.id}</p>
                <div className="mt-2">
                  <StatusBadge status={user.status} />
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
                <Shield className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Rôle</p>
                  <Badge variant="secondary" className="mt-1">{user.role}</Badge>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Organisation</p>
                  <p className="font-medium">{user.organization}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Date de création</p>
                  <p className="font-medium">15 janvier 2025</p>
                </div>
              </div>
            </div>

            {/* Activity section */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Activité récente</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Dernière connexion</span>
                  <span className="text-muted-foreground">Il y a 2 heures</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Actions effectuées</span>
                  <span className="text-muted-foreground">24 cette semaine</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
