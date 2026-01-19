import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Key, Shield, Database, Wifi } from "lucide-react";

export default function Settings() {
  const handleSave = () => {
    toast({ title: "Paramètres sauvegardés", description: "Les modifications ont été appliquées avec succès" });
  };

  return (
    <DashboardLayout title="Paramètres">
      <div className="grid gap-6 max-w-2xl">
        {/* Password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              <CardTitle>Changer le mot de passe</CardTitle>
            </div>
            <CardDescription>Mettez à jour votre mot de passe pour sécuriser votre compte</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Mot de passe actuel</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input id="new-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button onClick={handleSave}>Mettre à jour</Button>
          </CardContent>
        </Card>

        {/* Session Security */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle>Sécurité de la session</CardTitle>
            </div>
            <CardDescription>Paramètres de sécurité avancés</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="session-timeout">Déconnexion automatique</Label>
                <p className="text-sm text-muted-foreground">
                  Déconnexion après 30 minutes d'inactivité
                </p>
              </div>
              <Switch id="session-timeout" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="single-session">Session unique</Label>
                <p className="text-sm text-muted-foreground">
                  Une seule connexion active à la fois
                </p>
              </div>
              <Switch id="single-session" />
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              <CardTitle>Gestion des données</CardTitle>
            </div>
            <CardDescription>Exportation et sauvegarde de vos données</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full">
              Exporter mes données
            </Button>
            <Button variant="outline" className="w-full">
              Télécharger les rapports
            </Button>
          </CardContent>
        </Card>

        {/* IoT Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Wifi className="h-5 w-5 text-primary" />
              <CardTitle>Configuration IoT</CardTitle>
            </div>
            <CardDescription>Paramètres des objets connectés</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="auto-discovery">Découverte automatique</Label>
                <p className="text-sm text-muted-foreground">
                  Détecter automatiquement les nouveaux appareils
                </p>
              </div>
              <Switch id="auto-discovery" defaultChecked />
            </div>
            <div className="space-y-2">
              <Label htmlFor="refresh-rate">Intervalle de rafraîchissement (secondes)</Label>
              <Input id="refresh-rate" type="number" defaultValue="30" />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} className="w-full">
          Sauvegarder tous les paramètres
        </Button>
      </div>
    </DashboardLayout>
  );
}
