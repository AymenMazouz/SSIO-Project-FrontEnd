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
import { orionService } from "@/api/services/orionService";

const attributeSchema = z.object({
  name: z.string().min(1, "Nom requis"),
  type: z.enum(["Number", "Text", "Boolean", "DateTime", "geo:json", "StructuredValue"]),
  value: z.string().min(1, "Valeur requise"),
});

const entitySchema = z.object({
  id: z.string().min(1, "ID requis").refine(
    (val) => val.startsWith("urn:ngsi-ld:"),
    "L'ID doit commencer par urn:ngsi-ld:"
  ),
  type: z.string().min(1, "Type requis"),
  attributes: z.array(attributeSchema).min(1, "Au moins un attribut requis"),
});

type EntityFormData = z.infer<typeof entitySchema>;

export default function EntityForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [entityTypes, setEntityTypes] = useState<string[]>([]);
  const [customType, setCustomType] = useState("");

  const form = useForm<EntityFormData>({
    resolver: zodResolver(entitySchema),
    defaultValues: {
      id: "urn:ngsi-ld:",
      type: "",
      attributes: [{ name: "", type: "Text", value: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "attributes",
  });

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const types = await orionService.getTypes();
        setEntityTypes(types.map((t) => (typeof t === 'string' ? t : t.type)));
      } catch (error) {
        console.error("Failed to fetch entity types", error);
      }
    };
    fetchTypes();
  }, []);

  const parseValue = (value: string, type: string): any => {
    switch (type) {
      case "Number":
        return Number(value);
      case "Boolean":
        return value.toLowerCase() === "true";
      case "geo:json":
      case "StructuredValue":
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      default:
        return value;
    }
  };

  const handleSubmit = async (data: EntityFormData) => {
    try {
      setIsLoading(true);

      // Build entity object
      const entity: any = {
        id: data.id,
        type: data.type,
      };

      // Add attributes
      for (const attr of data.attributes) {
        entity[attr.name] = {
          type: attr.type,
          value: parseValue(attr.value, attr.type),
        };
      }

      await orionService.create(entity);
      toast({ title: "Succès", description: "Entité créée avec succès" });
      navigate("/dashboard/entities");
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de créer l'entité";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-update ID when type changes
  const watchType = form.watch("type");
  const updateIdPrefix = (type: string) => {
    const currentId = form.getValues("id");
    const basePrefix = "urn:ngsi-ld:";
    
    // If ID only contains the prefix or old type, update with new type
    if (currentId === basePrefix || currentId.match(/^urn:ngsi-ld:\w*:?$/)) {
      form.setValue("id", `${basePrefix}${type}:`);
    }
  };

  return (
    <DashboardLayout title="Nouvelle entité">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/entities")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux entités
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Créer une nouvelle entité</CardTitle>
            <CardDescription>
              Créez manuellement une entité dans Orion Context Broker
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type d'entité *</FormLabel>
                      <div className="flex gap-2">
                        <Select
                          onValueChange={(value) => {
                            if (value === "__custom__") {
                              return;
                            }
                            field.onChange(value);
                            updateIdPrefix(value);
                          }}
                          value={entityTypes.includes(field.value) ? field.value : "__custom__"}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger className="flex-1">
                              <SelectValue placeholder="Sélectionnez ou créez un type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {entityTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                            <SelectItem value="__custom__">
                              ✨ Nouveau type...
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {(!entityTypes.includes(field.value) || field.value === "") && (
                        <Input
                          placeholder="Entrez un nouveau type (ex: TemperatureSensor)"
                          value={field.value}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            updateIdPrefix(e.target.value);
                          }}
                          disabled={isLoading}
                          className="mt-2"
                        />
                      )}
                      <FormDescription>
                        Sélectionnez un type existant ou créez-en un nouveau
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID de l'entité *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="urn:ngsi-ld:Type:uniqueId"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Format: urn:ngsi-ld:Type:unique-identifier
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
                        Définissez les attributs de l'entité
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ name: "", type: "Text", value: "" })}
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
                        name={`attributes.${index}.name`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Nom</FormLabel>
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
                          <FormItem className="w-40">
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
                                <SelectItem value="Text">Text</SelectItem>
                                <SelectItem value="Number">Number</SelectItem>
                                <SelectItem value="Boolean">Boolean</SelectItem>
                                <SelectItem value="DateTime">DateTime</SelectItem>
                                <SelectItem value="geo:json">geo:json</SelectItem>
                                <SelectItem value="StructuredValue">StructuredValue</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`attributes.${index}.value`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Valeur</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="25.5"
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
                    onClick={() => navigate("/dashboard/entities")}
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
                    Créer l'entité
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
