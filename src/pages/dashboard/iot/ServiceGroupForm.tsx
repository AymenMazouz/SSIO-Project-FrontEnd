import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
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
import { ArrowLeft, Save, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { serviceGroupService } from "@/api/services/iotService";

const attributeSchema = z.object({
  object_id: z.string().min(1, "ID requis"),
  name: z.string().min(1, "Nom requis"),
  type: z.enum(["Number", "String", "Boolean", "DateTime"]),
});

const serviceGroupSchema = z.object({
  apikey: z.string().min(1, "API Key requise"),
  entity_type: z.string().min(1, "Type d'entité requis"),
  resource: z.enum(["/iot/d", "/iot/json"]),
  attributes: z.array(attributeSchema).min(1, "Au moins un attribut requis"),
});

type ServiceGroupFormData = z.infer<typeof serviceGroupSchema>;

export default function ServiceGroupForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ServiceGroupFormData>({
    resolver: zodResolver(serviceGroupSchema),
    defaultValues: {
      apikey: "",
      entity_type: "",
      resource: "/iot/d",
      attributes: [{ object_id: "", name: "", type: "Number" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "attributes",
  });

  const generateApiKey = () => {
    const uuid = crypto.randomUUID();
    form.setValue("apikey", uuid);
  };

  const handleSubmit = async (data: ServiceGroupFormData) => {
    try {
      setIsLoading(true);
      await serviceGroupService.create({
        services: [{
          apikey: data.apikey,
          entity_type: data.entity_type,
          resource: data.resource,
          attributes: data.attributes.map(attr => ({
            object_id: attr.object_id,
            name: attr.name,
            type: attr.type,
          })),
        }],
      });
      toast({ title: "Succès", description: "Groupe de services créé avec succès" });
      navigate("/dashboard/iot");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de créer le groupe";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout title="Nouveau groupe de services">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/iot")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour à la configuration IoT
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Créer un groupe de services</CardTitle>
            <CardDescription>
              Les groupes de services définissent les types d'appareils et comment leurs données sont interprétées
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="apikey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>API Key *</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input 
                              placeholder="my-unique-api-key" 
                              {...field} 
                              disabled={isLoading}
                            />
                          </FormControl>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={generateApiKey}
                            disabled={isLoading}
                          >
                            Générer
                          </Button>
                        </div>
                        <FormDescription>Clé unique pour ce groupe</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="entity_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type d'entité *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="TemperatureSensor" 
                            {...field} 
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormDescription>Ex: TemperatureSensor, MotionSensor</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="resource"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resource (Protocol) *</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez un protocole" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="/iot/d">
                            /iot/d - UltraLight 2.0
                          </SelectItem>
                          <SelectItem value="/iot/json">
                            /iot/json - JSON
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Protocole de communication des appareils
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Dynamic Attributes */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Attributs</h3>
                      <p className="text-sm text-muted-foreground">
                        Définissez les attributs que les appareils de ce type enverront
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ object_id: "", name: "", type: "Number" })}
                      disabled={isLoading}
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Ajouter
                    </Button>
                  </div>

                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-4 items-end p-4 border rounded-lg">
                      <FormField
                        control={form.control}
                        name={`attributes.${index}.object_id`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>ID court</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="t" 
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
                        name={`attributes.${index}.name`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Nom complet</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="temperature" 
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
                        name={`attributes.${index}.type`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Type</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                              disabled={isLoading}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Number">Number</SelectItem>
                                <SelectItem value="String">String</SelectItem>
                                <SelectItem value="Boolean">Boolean</SelectItem>
                                <SelectItem value="DateTime">DateTime</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1 || isLoading}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/iot")}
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
                    Créer le groupe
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
