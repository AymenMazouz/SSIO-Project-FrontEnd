import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Trash2,
  Loader2,
  Database,
  Edit2,
  RefreshCcw,
  Clock,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { orionService } from "@/api/services/orionService";
import type { OrionEntity } from "@/api/types";

interface EntityAttribute {
  type: string;
  value: any;
  metadata?: Record<string, any>;
}

export default function EntityDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const decodedId = id ? decodeURIComponent(id) : "";

  const [entity, setEntity] = useState<OrionEntity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit attribute dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingAttr, setEditingAttr] = useState<{ key: string; value: any } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchEntity = async () => {
    try {
      setIsLoading(true);
      const data = await orionService.getById(decodedId);
      setEntity(data);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de charger l'entité",
        variant: "destructive",
      });
      navigate("/dashboard/entities");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (decodedId) {
      fetchEntity();
    }
  }, [decodedId]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await orionService.delete(decodedId);
      toast({ title: "Succès", description: "Entité supprimée avec succès" });
      navigate("/dashboard/entities");
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de supprimer l'entité",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const openEditDialog = (key: string, attr: EntityAttribute) => {
    setEditingAttr({ key, value: attr.value });
    setEditValue(typeof attr.value === "object" ? JSON.stringify(attr.value, null, 2) : String(attr.value));
    setEditDialogOpen(true);
  };

  const handleUpdateAttribute = async () => {
    if (!entity || !editingAttr) return;

    try {
      setIsUpdating(true);
      
      let parsedValue: any = editValue;
      // Try to parse as JSON if it looks like an object/array
      try {
        if (editValue.startsWith("{") || editValue.startsWith("[")) {
          parsedValue = JSON.parse(editValue);
        } else if (!isNaN(Number(editValue))) {
          parsedValue = Number(editValue);
        } else if (editValue === "true" || editValue === "false") {
          parsedValue = editValue === "true";
        }
      } catch {
        // Keep as string
      }

      await orionService.updateAttributes(entity.id, {
        [editingAttr.key]: {
          value: parsedValue,
          type: (entity as any)[editingAttr.key]?.type || "Text"
        }
      });

      toast({ title: "Succès", description: "Attribut mis à jour avec succès" });
      fetchEntity(); // Refresh data
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de mettre à jour l'attribut",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
      setEditDialogOpen(false);
      setEditingAttr(null);
    }
  };

  const renderAttributeValue = (value: any) => {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground italic">null</span>;
    }
    if (typeof value === "object") {
      return (
        <pre className="text-sm bg-muted p-2 rounded overflow-x-auto">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }
    if (typeof value === "boolean") {
      return (
        <Badge variant={value ? "default" : "secondary"}>
          {value.toString()}
        </Badge>
      );
    }
    return <span>{String(value)}</span>;
  };

  const getAttributes = (): Array<{ key: string; attr: EntityAttribute }> => {
    if (!entity) return [];
    return Object.entries(entity)
      .filter(([key]) => key !== "id" && key !== "type")
      .map(([key, attr]) => ({ key, attr: attr as EntityAttribute }));
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Chargement...">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!entity) {
    return (
      <DashboardLayout title="Entité non trouvée">
        <div className="text-center py-12">
          <p className="text-muted-foreground">L'entité demandée n'existe pas.</p>
          <Button className="mt-4" onClick={() => navigate("/dashboard/entities")}>
            Retour à la liste
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const attributes = getAttributes();

  return (
    <DashboardLayout title="Détails de l'entité">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard/entities")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux entités
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl break-all">{entity.id}</CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge>{entity.type}</Badge>
                  <Badge variant="outline">{attributes.length} attributs</Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={fetchEntity}
                disabled={isLoading}
              >
                <RefreshCcw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                Actualiser
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Separator />

            {/* Attributes */}
            <div>
              <h3 className="text-lg font-medium mb-4">Attributs</h3>
              <div className="space-y-4">
                {attributes.map(({ key, attr }) => (
                  <div
                    key={key}
                    className="p-4 border rounded-lg space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{key}</span>
                        <Badge variant="outline" className="text-xs">
                          {attr.type}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(key, attr)}
                      >
                        <Edit2 className="mr-1 h-3 w-3" />
                        Modifier
                      </Button>
                    </div>
                    <div className="text-sm">
                      {renderAttributeValue(attr.value)}
                    </div>
                    {attr.metadata && Object.keys(attr.metadata).length > 0 && (
                      <div className="pt-2 border-t">
                        <span className="text-xs text-muted-foreground font-medium">
                          Métadonnées:
                        </span>
                        <div className="text-xs text-muted-foreground mt-1">
                          {Object.entries(attr.metadata).map(([mKey, mVal]) => (
                            <div key={mKey} className="flex gap-2">
                              <span className="font-mono">{mKey}:</span>
                              <span>{JSON.stringify(mVal)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Attribute Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Modifier l'attribut</DialogTitle>
              <DialogDescription>
                Modifier la valeur de l'attribut "{editingAttr?.key}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="attrValue">Valeur</Label>
                <Input
                  id="attrValue"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  placeholder="Entrez la nouvelle valeur"
                />
                <p className="text-xs text-muted-foreground">
                  Les nombres, booléens et JSON seront automatiquement parsés
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                disabled={isUpdating}
              >
                Annuler
              </Button>
              <Button onClick={handleUpdateAttribute} disabled={isUpdating}>
                {isUpdating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Edit2 className="mr-2 h-4 w-4" />
                )}
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
              <AlertDialogDescription>
                Êtes-vous sûr de vouloir supprimer l'entité "{entity.id}" ?
                <br />
                <span className="font-medium text-destructive">
                  Cette action est irréversible et supprimera toutes les données de cette entité.
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
