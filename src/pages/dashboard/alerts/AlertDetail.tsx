import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, AlertTriangle, Clock, Cpu, FileText, CheckCircle } from "lucide-react";
import { mockAlerts } from "@/data/mockData";

const severityColors: Record<string, string> = {
  Critique: "bg-destructive text-destructive-foreground",
  Haute: "bg-warning text-warning-foreground",
  Moyenne: "bg-info text-info-foreground",
  Basse: "bg-muted text-muted-foreground",
};

export default function AlertDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const alert = mockAlerts.find(a => a.id === id);

  if (!alert) {
    return (
      <DashboardLayout title="Alerte non trouvée">
        <div className="text-center py-12">
          <p className="text-muted-foreground">L'alerte demandée n'existe pas.</p>
          <Button onClick={() => navigate("/dashboard/alerts")} className="mt-4">
            Retour à la liste
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Détails de l'alerte">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/alerts")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Informations de l'alerte</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/dashboard/alerts/edit/${alert.id}`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </Button>
              <Button variant="secondary">
                <CheckCircle className="mr-2 h-4 w-4" />
                Marquer résolu
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Header */}
            <div className="flex items-center gap-6 pb-6 border-b">
              <div className={`h-20 w-20 rounded-full flex items-center justify-center ${
                alert.severity === "Critique" ? "bg-destructive/10" : 
                alert.severity === "Haute" ? "bg-warning/10" : "bg-info/10"
              }`}>
                <AlertTriangle className={`h-10 w-10 ${
                  alert.severity === "Critique" ? "text-destructive" : 
                  alert.severity === "Haute" ? "text-warning" : "text-info"
                }`} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{alert.type}</h2>
                <p className="text-muted-foreground">{alert.id}</p>
                <div className="mt-2 flex gap-2">
                  <Badge className={severityColors[alert.severity]}>{alert.severity}</Badge>
                  <StatusBadge status={alert.status} />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
              <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="font-medium">{alert.description}</p>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Cpu className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p className="font-medium">Capteur IoT</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Date et heure</p>
                  <p className="font-medium">{alert.date}</p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Historique</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div>
                    <p className="font-medium">Alerte créée</p>
                    <p className="text-sm text-muted-foreground">{alert.date}</p>
                  </div>
                </div>
                {alert.status === "Lu" && (
                  <div className="flex gap-4">
                    <div className="w-2 h-2 rounded-full bg-info mt-2" />
                    <div>
                      <p className="font-medium">Alerte consultée</p>
                      <p className="text-sm text-muted-foreground">Il y a 30 minutes</p>
                    </div>
                  </div>
                )}
                {alert.status === "Résolu" && (
                  <div className="flex gap-4">
                    <div className="w-2 h-2 rounded-full bg-success mt-2" />
                    <div>
                      <p className="font-medium">Alerte résolue</p>
                      <p className="text-sm text-muted-foreground">Il y a 10 minutes</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t">
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer l'alerte
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
