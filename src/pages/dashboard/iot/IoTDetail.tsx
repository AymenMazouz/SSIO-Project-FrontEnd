import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Cpu, MapPin, Clock, Wifi, Activity } from "lucide-react";
import { mockIoTObjects } from "@/data/mockData";

export default function IoTDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const item = mockIoTObjects.find(i => i.id === id);

  if (!item) {
    return (
      <DashboardLayout title="Objet IoT non trouvé">
        <div className="text-center py-12">
          <p className="text-muted-foreground">L'objet IoT demandé n'existe pas.</p>
          <Button onClick={() => navigate("/dashboard/iot")} className="mt-4">
            Retour à la liste
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Détails de l'objet IoT">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/iot")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Informations du capteur</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/dashboard/iot/edit/${item.id}`)}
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
                <Cpu className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{item.name}</h2>
                <p className="text-muted-foreground">{item.id}</p>
                <div className="mt-2 flex gap-2">
                  <StatusBadge status={item.status} />
                  <Badge variant="secondary">{item.type}</Badge>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Localisation</p>
                  <p className="font-medium">{item.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Wifi className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Protocole</p>
                  <Badge variant="outline">MQTT</Badge>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Dernière activité</p>
                  <p className="font-medium">{item.lastActivity}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                <Activity className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Fréquence d'envoi</p>
                  <p className="font-medium">Toutes les 5 minutes</p>
                </div>
              </div>
            </div>

            {/* Latest data */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Dernières mesures</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">23.5°C</p>
                  <p className="text-sm text-muted-foreground">Température</p>
                </Card>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">65%</p>
                  <p className="text-sm text-muted-foreground">Humidité</p>
                </Card>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">450ppm</p>
                  <p className="text-sm text-muted-foreground">CO2</p>
                </Card>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">320 lux</p>
                  <p className="text-sm text-muted-foreground">Luminosité</p>
                </Card>
              </div>
            </div>

            {/* Connection info */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Informations de connexion</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Adresse IP</span>
                  <span className="font-mono text-muted-foreground">192.168.1.{item.id.slice(-2)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Device ID</span>
                  <span className="font-mono text-muted-foreground">{item.id}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <span>Authentification</span>
                  <Badge variant="secondary">OAuth2</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
