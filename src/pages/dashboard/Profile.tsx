import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { Mail, Phone, Building, Calendar } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();

  const handleSave = () => {
    toast({ title: "Profil mis à jour", description: "Vos informations ont été enregistrées avec succès" });
  };

  return (
    <DashboardLayout title="Profil">
      <div className="grid gap-6 max-w-2xl">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {user?.name?.charAt(0) || "A"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">{user?.name || "Administrateur"}</h2>
                <p className="text-muted-foreground">@{user?.username || "admin"}</p>
                <Badge className="mt-2">{user?.role || "Admin"}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <Card>
          <CardHeader>
            <CardTitle>Informations personnelles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom</Label>
                <Input id="firstName" defaultValue="Admin" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom</Label>
                <Input id="lastName" defaultValue="SSIO" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" defaultValue="admin@ssio.com" className="pl-10" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="phone" type="tel" defaultValue="+33 1 23 45 67 89" className="pl-10" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization">Organisation</Label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="organization" defaultValue="SSIO-Project" className="pl-10" disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="joined">Date d'inscription</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="joined" defaultValue="15 Janvier 2024" className="pl-10" disabled />
              </div>
            </div>

            <Button onClick={handleSave} className="w-full">
              Sauvegarder les modifications
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
