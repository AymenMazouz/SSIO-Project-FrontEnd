import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ArrowRight, Save, Loader2, User, Shield, CheckCircle2, Plus, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { userService } from "@/api/services/userService";
import { roleService } from "@/api/services/roleService";
import type { UserDetails, CreateUserRequest, Role } from "@/api/types";
import { cn } from "@/lib/utils";

// Schema for creating a new user (with roles selection)
const createUserSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  roleIds: z.array(z.string()).min(1, "Au moins un rôle doit être sélectionné"),
});

// Schema for editing an existing user
const updateUserSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
  email: z.string().email("Email invalide"),
  enabled: z.boolean(),
});

type CreateUserFormData = z.infer<typeof createUserSchema>;
type UpdateUserFormData = z.infer<typeof updateUserSchema>;

export default function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [existingUser, setExistingUser] = useState<UserDetails | null>(null);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  
  // States for edit mode role management
  const [userRoles, setUserRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [isAssigningRole, setIsAssigningRole] = useState(false);

  const steps = [
    { number: 1, title: "Informations", icon: User },
    { number: 2, title: "Rôles", icon: Shield },
    { number: 3, title: "Résumé", icon: CheckCircle2 },
  ];

  const createForm = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      roleIds: [],
    },
    mode: "onChange",
  });

  const updateForm = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      username: "",
      email: "",
      enabled: true,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsFetching(true);
        
        // Always fetch available roles
        const roles = await roleService.list();
        setAvailableRoles(roles);
        
        // If editing, also fetch user data and their roles
        if (isEditMode && id) {
          const user = await userService.getById(id);
          setExistingUser(user);
          updateForm.reset({
            username: user.username,
            email: user.email,
            enabled: user.enabled,
          });
          
          // Fetch user's current roles
          try {
            const roles = await userService.getRoles(id);
            setUserRoles(roles || []);
          } catch (rolesError) {
            console.error('Error fetching user roles:', rolesError);
            setUserRoles([]);
          }
        }
      } catch (error) {
        toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
        if (isEditMode) {
          navigate("/dashboard/users");
        }
      } finally {
        setIsFetching(false);
      }
    };
    fetchData();
  }, [id, isEditMode, navigate, updateForm]);

  const handleCreate = async (data: CreateUserFormData) => {
    // This is now only called to create the user in step 1
    try {
      setIsLoading(true);
      
      // Create user
      const { roleIds, ...userData } = data;
      console.log("Creating user with data:", userData);
      const createdUser = await userService.create(userData as CreateUserRequest);
      console.log("Created user response:", createdUser);
      
      // Get the user ID from the created user
      const userId = createdUser.id || createdUser.email;
      setCreatedUserId(userId);
      
      toast({ title: "Succès", description: "Utilisateur créé. Sélectionnez maintenant les rôles." });
      setCurrentStep(2);
    } catch (error: any) {
      console.error("Create user error:", error);
      console.error("Error response:", error.response?.data);
      
      // Get error message from server response
      let message = "Impossible de créer l'utilisateur";
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.validationErrors) {
        message = Object.values(error.validationErrors).join(", ");
      } else if (error.message) {
        message = error.message;
      }
      
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Assign roles to the created user (called in step 3)
  const handleAssignRoles = async () => {
    if (!createdUserId) {
      toast({ title: "Erreur", description: "Utilisateur non créé", variant: "destructive" });
      return;
    }

    const roleIds = createForm.getValues("roleIds");
    console.log("Assigning roles:", roleIds, "to user:", createdUserId);
    
    if (roleIds.length === 0) {
      toast({ title: "Erreur", description: "Sélectionnez au moins un rôle", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);
      
      // Assign selected roles to the user
      const errors: string[] = [];
      for (const roleId of roleIds) {
        try {
          console.log(`Assigning role ${roleId} to user ${createdUserId}`);
          await userService.assignRole(createdUserId, roleId);
          console.log(`Role ${roleId} assigned successfully`);
        } catch (roleError: any) {
          console.error(`Failed to assign role ${roleId}:`, roleError);
          console.error(`Error response:`, roleError.response?.data);
          const errorMsg = roleError.response?.data?.message || `Échec pour le rôle ${roleId}`;
          errors.push(errorMsg);
        }
      }
      
      if (errors.length > 0) {
        toast({ title: "Attention", description: errors.join(", "), variant: "destructive" });
      } else {
        toast({ title: "Succès", description: "Rôles assignés avec succès" });
      }
      navigate("/dashboard/users");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible d'assigner les rôles";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Validation for step navigation
  const validateStep1 = async () => {
    const result = await createForm.trigger(["username", "email", "password"]);
    return result;
  };

  const validateStep2 = async () => {
    const result = await createForm.trigger(["roleIds"]);
    return result;
  };

  const handleNextStep = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentStep === 1) {
      const isValid = await validateStep1();
      if (isValid) {
        // Create user and get ID before moving to step 2
        const data = createForm.getValues();
        await handleCreate(data);
      }
    } else if (currentStep === 2) {
      const isValid = await validateStep2();
      if (isValid) setCurrentStep(3);
    }
  };

  const handlePreviousStep = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Don't allow going back to step 1 after user is created
    if (currentStep === 3) setCurrentStep(2);
  };

  const handleUpdate = async (data: UpdateUserFormData) => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      await userService.update(id, data);
      toast({ title: "Succès", description: "Utilisateur modifié avec succès" });
      navigate("/dashboard/users");
    } catch (error: any) {
      let message = "Impossible de modifier l'utilisateur";
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.validationErrors) {
        message = Object.values(error.validationErrors).join(", ");
      }
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Role management functions for edit mode
  const handleAssignRole = async () => {
    if (!id || !selectedRoleId) return;
    
    try {
      setIsAssigningRole(true);
      await userService.assignRole(id, selectedRoleId);
      const updatedRoles = await userService.getRoles(id);
      setUserRoles(updatedRoles);
      setSelectedRoleId("");
      toast({ title: "Succès", description: "Rôle assigné avec succès" });
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible d'assigner le rôle";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsAssigningRole(false);
    }
  };

  const handleRemoveRole = async (roleId: string) => {
    if (!id) return;
    
    try {
      await userService.removeRole(id, roleId);
      setUserRoles(userRoles.filter(r => r.id !== roleId));
      toast({ title: "Succès", description: "Rôle retiré avec succès" });
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de retirer le rôle";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    }
  };

  // Get roles that are not yet assigned to the user (for edit mode)
  const availableRolesForUser = availableRoles.filter(
    role => !userRoles.some(ur => ur.id === role.id)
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
    <DashboardLayout title={isEditMode ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}>
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/users")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la liste
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>
              {isEditMode ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditMode ? (
              <Form {...updateForm}>
                <form onSubmit={updateForm.handleSubmit(handleUpdate)} className="space-y-6">
                  <FormField
                    control={updateForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom d'utilisateur</FormLabel>
                        <FormControl>
                          <Input placeholder="john_doe" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={updateForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={updateForm.control}
                    name="enabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Compte actif</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Activer ou désactiver l'accès de cet utilisateur
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isLoading}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* Roles Management Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Gestion des rôles</h3>
                    </div>
                    
                    {/* Current roles */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-3">Rôles assignés</p>
                      <div className="flex flex-wrap gap-2">
                        {userRoles.length > 0 ? (
                          userRoles.map((role) => (
                            <Badge key={role.id} variant="secondary" className="px-3 py-1 text-sm">
                              {role.role_id || role.name}
                              <button
                                type="button"
                                onClick={() => handleRemoveRole(role.id)}
                                className="ml-2 hover:text-destructive"
                                title="Retirer ce rôle"
                                aria-label="Retirer ce rôle"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))
                        ) : (
                          <p className="text-muted-foreground text-sm italic">Aucun rôle assigné</p>
                        )}
                      </div>
                    </div>

                    {/* Add role */}
                    {availableRolesForUser.length > 0 && (
                      <div className="flex gap-2 items-center">
                        <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                          <SelectTrigger className="w-[250px]">
                            <SelectValue placeholder="Sélectionner un rôle à ajouter" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableRolesForUser.map((role) => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.role_id || role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button 
                          type="button"
                          onClick={handleAssignRole} 
                          disabled={!selectedRoleId || isAssigningRole}
                          size="sm"
                        >
                          {isAssigningRole ? (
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

                  <div className="flex justify-end gap-4 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate("/dashboard/users")}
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
                      Enregistrer
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <Form {...createForm}>
                <div className="space-y-6">
                  {/* Stepper */}
                  <div className="flex items-center justify-between mb-8">
                    {steps.map((step, index) => (
                      <div key={step.number} className="flex items-center">
                        <div className="flex flex-col items-center">
                          <div
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                              currentStep === step.number
                                ? "border-primary bg-primary text-primary-foreground"
                                : currentStep > step.number
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground/30 text-muted-foreground"
                            )}
                          >
                            {currentStep > step.number ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              <step.icon className="h-5 w-5" />
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-xs mt-2 font-medium",
                              currentStep >= step.number
                                ? "text-primary"
                                : "text-muted-foreground"
                            )}
                          >
                            {step.title}
                          </span>
                        </div>
                        {index < steps.length - 1 && (
                          <div
                            className={cn(
                              "w-16 h-0.5 mx-2",
                              currentStep > step.number
                                ? "bg-primary"
                                : "bg-muted-foreground/30"
                            )}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Step 1: User Information */}
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      <div className="mb-4">
                        <h3 className="text-lg font-medium">Informations de l'utilisateur</h3>
                        <p className="text-sm text-muted-foreground">
                          Renseignez les informations de base du nouvel utilisateur
                        </p>
                      </div>

                      <FormField
                        control={createForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom d'utilisateur *</FormLabel>
                            <FormControl>
                              <Input placeholder="john_doe" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={createForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe *</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} disabled={isLoading} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 2: Role Selection */}
                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <div className="mb-4">
                        <h3 className="text-lg font-medium">Attribution des rôles</h3>
                        <p className="text-sm text-muted-foreground">
                          Sélectionnez au moins un rôle pour cet utilisateur
                        </p>
                      </div>

                      <FormField
                        control={createForm.control}
                        name="roleIds"
                        render={() => (
                          <FormItem>
                            <div className="space-y-3 rounded-lg border p-4">
                              {availableRoles.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Aucun rôle disponible</p>
                              ) : (
                                availableRoles.map((role) => {
                                  // Use role.id for API calls, role.name for display
                                  const roleId = role.id;
                                  const roleName = role.name || role.role_id || role.id;
                                  return (
                                    <FormField
                                      key={roleId}
                                      control={createForm.control}
                                      name="roleIds"
                                      render={({ field }) => (
                                        <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                                          <FormControl>
                                            <Checkbox
                                              checked={field.value?.includes(roleId)}
                                              onCheckedChange={(checked) => {
                                                const current = field.value || [];
                                                if (checked) {
                                                  field.onChange([...current, roleId]);
                                                } else {
                                                  field.onChange(current.filter((v) => v !== roleId));
                                                }
                                              }}
                                              disabled={isLoading}
                                            />
                                          </FormControl>
                                          <FormLabel className="font-normal cursor-pointer flex-1">
                                            <div className="flex items-center gap-2">
                                              <Shield className="h-4 w-4 text-muted-foreground" />
                                              {roleName}
                                            </div>
                                          </FormLabel>
                                        </FormItem>
                                      )}
                                    />
                                  );
                                })
                              )}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 3: Summary */}
                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <div className="mb-4">
                        <h3 className="text-lg font-medium">Résumé</h3>
                        <p className="text-sm text-muted-foreground">
                          Vérifiez les informations avant de créer l'utilisateur
                        </p>
                      </div>

                      <div className="rounded-lg border p-4 space-y-4">
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-2">
                            Informations de l'utilisateur
                          </h4>
                          <div className="grid gap-2">
                            <div className="flex justify-between py-2 border-b">
                              <span className="text-sm text-muted-foreground">Nom d'utilisateur</span>
                              <span className="text-sm font-medium">{createForm.watch("username")}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b">
                              <span className="text-sm text-muted-foreground">Email</span>
                              <span className="text-sm font-medium">{createForm.watch("email")}</span>
                            </div>
                            <div className="flex justify-between py-2">
                              <span className="text-sm text-muted-foreground">Mot de passe</span>
                              <span className="text-sm font-medium">••••••••</span>
                            </div>
                          </div>
                        </div>

                        <Separator />

                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-2">
                            Rôles attribués
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {createForm.watch("roleIds")?.map((roleId) => {
                              // Find the role name for display
                              const role = availableRoles.find(r => r.id === roleId);
                              const roleName = role?.name || role?.role_id || roleId;
                              return (
                                <Badge key={roleId} variant="secondary" className="flex items-center gap-1">
                                  <Shield className="h-3 w-3" />
                                  {roleName}
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between gap-4 pt-4">
                    <div>
                      {currentStep === 1 ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate("/dashboard/users")}
                          disabled={isLoading}
                        >
                          Annuler
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={(e) => handlePreviousStep(e)}
                          disabled={isLoading}
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" />
                          Précédent
                        </Button>
                      )}
                    </div>
                    <div>
                      {currentStep < 3 ? (
                        <Button
                          type="button"
                          onClick={(e) => handleNextStep(e)}
                          disabled={isLoading}
                        >
                          {isLoading && currentStep === 1 ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : null}
                          {currentStep === 1 ? "Créer et continuer" : "Suivant"}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      ) : (
                        <Button 
                          type="button" 
                          disabled={isLoading}
                          onClick={handleAssignRoles}
                        >
                          {isLoading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="mr-2 h-4 w-4" />
                          )}
                          Assigner les rôles
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
