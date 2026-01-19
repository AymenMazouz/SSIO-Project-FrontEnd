import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { mockIoTObjects } from "@/data/mockData";

const iotSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  type: z.string().min(1, "Veuillez sélectionner un type"),
  location: z.string().min(2, "Veuillez entrer une localisation"),
  status: z.string().min(1, "Veuillez sélectionner un statut"),
  protocol: z.string().min(1, "Veuillez sélectionner un protocole"),
  ipAddress: z.string().optional(),
});

type IoTFormData = z.infer<typeof iotSchema>;

export default function IoTForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const existingItem = isEditMode ? mockIoTObjects.find(i => i.id === id) : null;

  const form = useForm<IoTFormData>({
    resolver: zodResolver(iotSchema),
    defaultValues: existingItem || {
      name: "",
      type: "",
      location: "",
      status: "Actif",
      protocol: "",
      ipAddress: "",
    },
  });

  const handleSubmit = (data: IoTFormData) => {
    if (isEditMode) {
      toast({ title: "Succès", description: "Objet IoT modifié avec succès" });
    } else {
      toast({ title: "Succès", description: "Objet IoT créé avec succès" });
    }
    navigate("/dashboard/iot");
  };

  return (
    <DashboardLayout title={isEditMode ? "Modifier l'objet IoT" : "Ajouter un objet IoT"}>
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
          <CardHeader>
            <CardTitle>
              {isEditMode ? "Modifier l'objet IoT" : "Nouvel objet IoT"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom du capteur</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Capteur température - Salle A" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type de capteur</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Température">Température</SelectItem>
                            <SelectItem value="Humidité">Humidité</SelectItem>
                            <SelectItem value="CO2">CO2</SelectItem>
                            <SelectItem value="Luminosité">Luminosité</SelectItem>
                            <SelectItem value="Mouvement">Mouvement</SelectItem>
                            <SelectItem value="Pression">Pression</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="protocol"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Protocole</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un protocole" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="MQTT">MQTT</SelectItem>
                            <SelectItem value="HTTP">HTTP</SelectItem>
                            <SelectItem value="CoAP">CoAP</SelectItem>
                            <SelectItem value="LoRaWAN">LoRaWAN</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Localisation</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Bâtiment A - Étage 2 - Salle 201" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="ipAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adresse IP (optionnel)</FormLabel>
                        <FormControl>
                          <Input placeholder="192.168.1.100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Statut</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un statut" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Actif">Actif</SelectItem>
                            <SelectItem value="Inactif">Inactif</SelectItem>
                            <SelectItem value="Maintenance">Maintenance</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/iot")}
                  >
                    Annuler
                  </Button>
                  <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    {isEditMode ? "Enregistrer" : "Créer"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
