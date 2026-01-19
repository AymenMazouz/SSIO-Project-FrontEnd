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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { mockRoles } from "@/data/mockData";

const permissions = [
  { id: "users_read", label: "Voir les utilisateurs" },
  { id: "users_write", label: "Gérer les utilisateurs" },
  { id: "roles_read", label: "Voir les rôles" },
  { id: "roles_write", label: "Gérer les rôles" },
  { id: "iot_read", label: "Voir les objets IoT" },
  { id: "iot_write", label: "Gérer les objets IoT" },
  { id: "data_read", label: "Voir les données" },
  { id: "data_export", label: "Exporter les données" },
  { id: "alerts_read", label: "Voir les alertes" },
  { id: "alerts_write", label: "Gérer les alertes" },
  { id: "settings_read", label: "Voir les paramètres" },
  { id: "settings_write", label: "Modifier les paramètres" },
];

const roleSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  permissions: z.array(z.string()).min(1, "Sélectionnez au moins une permission"),
});

type RoleFormData = z.infer<typeof roleSchema>;

export default function RoleForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const existingRole = isEditMode ? mockRoles.find(r => r.id === id) : null;

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: existingRole ? {
      name: existingRole.name,
      description: existingRole.description,
      permissions: existingRole.permissions || [],
    } : {
      name: "",
      description: "",
      permissions: [],
    },
  });

  const handleSubmit = (data: RoleFormData) => {
    if (isEditMode) {
      toast({ title: "Succès", description: "Rôle modifié avec succès" });
    } else {
      toast({ title: "Succès", description: "Rôle créé avec succès" });
    }
    navigate("/dashboard/roles");
  };

  return (
    <DashboardLayout title={isEditMode ? "Modifier le rôle" : "Ajouter un rôle"}>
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
          <CardHeader>
            <CardTitle>
              {isEditMode ? "Modifier le rôle" : "Nouveau rôle"}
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
                      <FormLabel>Nom du rôle</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Opérateur terrain" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Décrivez les responsabilités de ce rôle..." 
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="permissions"
                  render={() => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel>Permissions</FormLabel>
                        <FormDescription>
                          Sélectionnez les permissions accordées à ce rôle
                        </FormDescription>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {permissions.map((permission) => (
                          <FormField
                            key={permission.id}
                            control={form.control}
                            name="permissions"
                            render={({ field }) => (
                              <FormItem
                                className="flex items-center space-x-3 space-y-0 p-3 bg-muted/50 rounded-lg"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(permission.id)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, permission.id])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== permission.id
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal cursor-pointer">
                                  {permission.label}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/roles")}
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
