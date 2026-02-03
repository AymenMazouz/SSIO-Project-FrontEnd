import { useState, useEffect } from "react";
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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { permissionService } from "@/api/services/permissionService";
import type { Permission } from "@/api/types";

const permissionSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  description: z.string().optional(),
  action: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"], {
    required_error: "Sélectionnez une action",
  }),
  resource: z.string().min(1, "La ressource est requise"),
});

type PermissionFormData = z.infer<typeof permissionSchema>;

export default function PermissionForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEditMode);

  const form = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues: {
      name: "",
      description: "",
      action: undefined,
      resource: "",
    },
  });

  useEffect(() => {
    if (isEditMode && id) {
      const fetchPermission = async () => {
        try {
          setIsFetching(true);
          const permission = await permissionService.getById(id);
          form.reset({
            name: permission.name,
            description: permission.description || "",
            action: permission.action,
            resource: permission.resource,
          });
        } catch (error: any) {
          toast({ 
            title: "Erreur", 
            description: error.response?.data?.message || "Impossible de charger la permission", 
            variant: "destructive" 
          });
          navigate("/dashboard/permissions");
        } finally {
          setIsFetching(false);
        }
      };
      fetchPermission();
    }
  }, [id, isEditMode, navigate, form]);

  const handleSubmit = async (data: PermissionFormData) => {
    try {
      setIsLoading(true);
      
      if (isEditMode && id) {
        await permissionService.update(id, data);
        toast({ title: "Succès", description: "Permission modifiée avec succès" });
      } else {
        await permissionService.create({
          name: data.name,
          description: data.description,
          action: data.action,
          resource: data.resource,
        });
        toast({ title: "Succès", description: "Permission créée avec succès" });
      }
      
      navigate("/dashboard/permissions");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de sauvegarder la permission";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <DashboardLayout title="Chargement...">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={isEditMode ? "Modifier la permission" : "Ajouter une permission"}>
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/permissions")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>
              {isEditMode ? "Modifier la permission" : "Nouvelle permission"}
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
                      <FormLabel>Nom *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: Read Entities" 
                          {...field} 
                          disabled={isLoading}
                        />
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
                        <Input 
                          placeholder="Ex: Allow reading context entities" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Description optionnelle de la permission
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="action"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Action HTTP *</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez une action" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="GET">GET - Lecture</SelectItem>
                          <SelectItem value="POST">POST - Création</SelectItem>
                          <SelectItem value="PUT">PUT - Mise à jour complète</SelectItem>
                          <SelectItem value="PATCH">PATCH - Mise à jour partielle</SelectItem>
                          <SelectItem value="DELETE">DELETE - Suppression</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="resource"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ressource *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: /orion/entities, /iot/*, /users" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Chemin de la ressource (supporte les wildcards: /iot/*)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/permissions")}
                    disabled={isLoading}
                  >
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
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
