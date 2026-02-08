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
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, Loader2, Key, Plus, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { roleService } from "@/api/services/roleService";
import { permissionService } from "@/api/services/permissionService";
import type { Role, Permission } from "@/api/types";

const roleSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
});

type RoleFormData = z.infer<typeof roleSchema>;

export default function RoleForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEditMode);
  const [existingRole, setExistingRole] = useState<Role | null>(null);
  
  // Permission management states (for edit mode)
  const [rolePermissions, setRolePermissions] = useState<Permission[]>([]);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermission, setSelectedPermission] = useState<string>("");
  const [isAssigningPermission, setIsAssigningPermission] = useState(false);

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    if (isEditMode && id) {
      const fetchRole = async () => {
        try {
          setIsFetching(true);
          const role = await roleService.getById(id);
          setExistingRole(role);
          form.reset({
            name: role.name || role.role_id || "",
          });
          
          // Fetch role's permissions
          try {
            const permsData = await roleService.getPermissions(id);
            setRolePermissions(permsData || []);
          } catch {
            setRolePermissions([]);
          }
          
          // Fetch all permissions for assignment
          try {
            const allPermsData = await permissionService.list();
            setAllPermissions(allPermsData || []);
          } catch {
            setAllPermissions([]);
          }
        } catch (error: any) {
          toast({ 
            title: "Erreur", 
            description: error.response?.data?.message || "Impossible de charger le rôle", 
            variant: "destructive" 
          });
          navigate("/dashboard/roles");
        } finally {
          setIsFetching(false);
        }
      };
      fetchRole();
    }
  }, [id, isEditMode, navigate, form]);

  const handleSubmit = async (data: RoleFormData) => {
    try {
      setIsLoading(true);
      
      if (isEditMode && id) {
        await roleService.update(id, { name: data.name });
        toast({ title: "Succès", description: "Rôle modifié avec succès" });
      } else {
        await roleService.create({ name: data.name });
        toast({ title: "Succès", description: "Rôle créé avec succès" });
      }
      
      navigate("/dashboard/roles");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de sauvegarder le rôle";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Permission management functions (for edit mode)
  const handleAssignPermission = async () => {
    if (!id || !selectedPermission) return;
    
    try {
      setIsAssigningPermission(true);
      await roleService.assignPermission(id, selectedPermission);
      
      // Refresh permissions
      const permsData = await roleService.getPermissions(id);
      setRolePermissions(permsData || []);
      setSelectedPermission("");
      
      toast({ title: "Succès", description: "Permission assignée avec succès" });
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible d'assigner la permission", 
        variant: "destructive" 
      });
    } finally {
      setIsAssigningPermission(false);
    }
  };

  const handleRemovePermission = async (permissionId: string) => {
    if (!id) return;
    
    try {
      await roleService.removePermission(id, permissionId);
      setRolePermissions(rolePermissions.filter(p => p.id !== permissionId));
      toast({ title: "Succès", description: "Permission retirée avec succès" });
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.response?.data?.message || "Impossible de retirer la permission", 
        variant: "destructive" 
      });
    }
  };

  // Get permissions that are not already assigned
  const availablePermissions = allPermissions.filter(
    p => !rolePermissions.some(rp => rp.id === p.id)
  );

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
    <DashboardLayout title={isEditMode ? "Modifier le rôle" : "Ajouter un rôle"}>
      <div className="max-w-2xl mx-auto">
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
                      <FormLabel>Nom du rôle *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: Device Manager" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {isEditMode ? (
                  <>
                    <Separator />

                    {/* Permissions Management Section (Edit Mode Only) */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Key className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Gestion des permissions</h3>
                      </div>
                      
                      {/* Current permissions */}
                      <div>
                        <p className="text-sm text-muted-foreground mb-3">Permissions assignées</p>
                        <div className="space-y-2">
                          {rolePermissions.length > 0 ? (
                            rolePermissions.map((perm) => (
                              <div 
                                key={perm.id} 
                                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <Badge variant="outline">{perm.action}</Badge>
                                  <div>
                                    <p className="font-medium">{perm.name}</p>
                                    <p className="text-sm text-muted-foreground">{perm.resource}</p>
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemovePermission(perm.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))
                          ) : (
                            <p className="text-muted-foreground text-sm italic p-4 bg-muted/30 rounded-lg text-center">
                              Aucune permission assignée
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Add permission */}
                      {availablePermissions.length > 0 && (
                        <div className="flex gap-2 items-center">
                          <Select value={selectedPermission} onValueChange={setSelectedPermission}>
                            <SelectTrigger className="flex-1">
                              <SelectValue placeholder="Sélectionner une permission à ajouter" />
                            </SelectTrigger>
                            <SelectContent>
                              {availablePermissions.map((perm) => (
                                <SelectItem key={perm.id} value={perm.id}>
                                  {perm.name} ({perm.action} {perm.resource})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button 
                            type="button"
                            onClick={handleAssignPermission} 
                            disabled={!selectedPermission || isAssigningPermission}
                            size="sm"
                          >
                            {isAssigningPermission ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <Plus className="mr-1 h-4 w-4" />
                                Ajouter
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Note: Les permissions peuvent être assignées après la création du rôle dans le formulaire de modification.
                  </p>
                )}

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/roles")}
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
