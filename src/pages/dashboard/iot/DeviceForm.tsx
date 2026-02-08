import { useState, useEffect } from "react";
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
import { deviceService, serviceGroupService } from "@/api/services/iotService";
import type { ServiceGroup } from "@/api/types";

const attributeSchema = z.object({
  object_id: z.string().min(1, "ID requis"),
  name: z.string().min(1, "Nom requis"),
  type: z.string().min(1, "Type requis"),
});

const deviceSchema = z.object({
  device_id: z.string().min(1, "Device ID requis"),
  entity_name: z.string().min(1, "Entity Name requis"),
  entity_type: z.string().min(1, "Type d'entité requis"),
  apikey: z.string().min(1, "API Key requise"),
  protocol: z.enum(["IoTA-UL", "IoTA-JSON"]),
  transport: z.enum(["HTTP", "MQTT"]),
  attributes: z.array(attributeSchema).min(1, "Au moins un attribut requis"),
});

type DeviceFormData = z.infer<typeof deviceSchema>;

export default function DeviceForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [serviceGroups, setServiceGroups] = useState<ServiceGroup[]>([]);

  const form = useForm<DeviceFormData>({
    resolver: zodResolver(deviceSchema),
    defaultValues: {
      device_id: "",
      entity_name: "",
      entity_type: "",
      apikey: "",
      protocol: "IoTA-UL",
      transport: "HTTP",
      attributes: [{ object_id: "", name: "", type: "Number" }],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "attributes",
  });

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await serviceGroupService.list();
        setServiceGroups(response.services || []);
      } catch (error) {
        toast({ 
          title: "Erreur", 
          description: "Impossible de charger les groupes de services", 
          variant: "destructive" 
        });
      } finally {
        setIsFetching(false);
      }
    };
    fetchGroups();
  }, []);

  // When entity_type changes, auto-fill apikey and attributes
  const handleEntityTypeChange = (entityType: string) => {
    form.setValue("entity_type", entityType);
    
    const group = serviceGroups.find(g => g.entity_type === entityType);
    if (group) {
      form.setValue("apikey", group.apikey);
      // Set protocol based on resource
      if (group.resource === "/iot/d") {
        form.setValue("protocol", "IoTA-UL");
      } else {
        form.setValue("protocol", "IoTA-JSON");
      }
      // Copy attributes from group
      const attrs = group.attributes.map(a => ({
        object_id: a.object_id,
        name: a.name,
        type: a.type,
      }));
      replace(attrs);
    }
  };

  // Auto-generate entity_name when device_id and entity_type change
  const watchDeviceId = form.watch("device_id");
  const watchEntityType = form.watch("entity_type");
  
  useEffect(() => {
    if (watchDeviceId && watchEntityType) {
      form.setValue("entity_name", `urn:ngsi-ld:${watchEntityType}:${watchDeviceId}`);
    }
  }, [watchDeviceId, watchEntityType, form]);

  const handleSubmit = async (data: DeviceFormData) => {
    try {
      setIsLoading(true);
      await deviceService.create({
        devices: [{
          device_id: data.device_id,
          entity_name: data.entity_name,
          entity_type: data.entity_type,
          apikey: data.apikey,
          protocol: data.protocol,
          transport: data.transport,
          attributes: data.attributes.map(attr => ({
            object_id: attr.object_id,
            name: attr.name,
            type: attr.type,
          })),
        }],
      });
      toast({ title: "Succès", description: "Appareil provisionné avec succès" });
      navigate("/dashboard/iot");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de provisionner l'appareil";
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
    <DashboardLayout title="Provisionner un appareil">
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
            <CardTitle>Provisionner un nouvel appareil</CardTitle>
            <CardDescription>
              Enregistrez un capteur physique IoT pour qu'il puisse envoyer des données
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="device_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Device ID *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="temp001" 
                            {...field} 
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormDescription>ID unique de l'appareil</FormDescription>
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
                        <Select 
                          onValueChange={handleEntityTypeChange} 
                          value={field.value}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionnez un type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {serviceGroups.length === 0 ? (
                              <SelectItem value="none" disabled>
                                Aucun groupe configuré
                              </SelectItem>
                            ) : (
                              serviceGroups.map((group) => (
                                <SelectItem key={group.apikey} value={group.entity_type}>
                                  {group.entity_type}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormDescription>Basé sur les groupes de services</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="entity_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Entity Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="urn:ngsi-ld:TemperatureSensor:001" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Format: urn:ngsi-ld:Type:ID (auto-généré)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="apikey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>API Key *</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            disabled={isLoading}
                            readOnly
                            className="bg-muted"
                          />
                        </FormControl>
                        <FormDescription>Auto-rempli</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="protocol"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Protocole *</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="IoTA-UL">IoTA-UL (UltraLight)</SelectItem>
                            <SelectItem value="IoTA-JSON">IoTA-JSON</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="transport"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transport *</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="HTTP">HTTP</SelectItem>
                            <SelectItem value="MQTT">MQTT</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Dynamic Attributes */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Attributs</h3>
                      <p className="text-sm text-muted-foreground">
                        Les attributs que cet appareil enverra (copiés du groupe)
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
                    <div key={field.id} className="flex gap-4 items-end p-4 border rounded-lg bg-muted/30">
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
                            <FormControl>
                              <Input 
                                placeholder="Number" 
                                {...field} 
                                disabled={isLoading}
                              />
                            </FormControl>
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
                    Provisionner l'appareil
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
