import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Plus,
  Search,
  Eye,
  Trash2,
  Loader2,
  RefreshCcw,
  Database,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { orionService } from "@/api/services/orionService";
import type { OrionEntity } from "@/api/types";

export default function EntityDataPage() {
  const navigate = useNavigate();

  const [entities, setEntities] = useState<OrionEntity[]>([]);
  const [entityTypes, setEntityTypes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entityToDelete, setEntityToDelete] = useState<OrionEntity | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEntities = useCallback(async () => {
    try {
      setIsLoading(true);
      const params: any = {};
      if (typeFilter && typeFilter !== "all") {
        params.type = typeFilter;
      }
      if (searchQuery.trim()) {
        params.idPattern = `.*${searchQuery}.*`;
      }
      const data = await orionService.list(params);
      setEntities(data);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de charger les entités",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [typeFilter, searchQuery]);

  const fetchEntityTypes = async () => {
    try {
      const types = await orionService.getTypes();
      setEntityTypes(types.map((t) => (typeof t === 'string' ? t : t.type)));
    } catch (error) {
      console.error("Failed to fetch entity types", error);
    }
  };

  useEffect(() => {
    fetchEntityTypes();
    fetchEntities();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchEntities();
    }, 500); // Debounce search
    return () => clearTimeout(timeoutId);
  }, [fetchEntities]);

  const handleDelete = async () => {
    if (!entityToDelete) return;
    
    try {
      setIsDeleting(true);
      await orionService.delete(entityToDelete.id);
      toast({ title: "Succès", description: "Entité supprimée avec succès" });
      fetchEntities();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de supprimer l'entité",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setEntityToDelete(null);
    }
  };

  const openDeleteDialog = (entity: OrionEntity) => {
    setEntityToDelete(entity);
    setDeleteDialogOpen(true);
  };

  const getAttributeCount = (entity: OrionEntity) => {
    // Count all properties except id and type
    return Object.keys(entity).filter(k => k !== "id" && k !== "type").length;
  };

  const getPreviewAttributes = (entity: OrionEntity) => {
    // Show first 3 attribute names
    const attrs = Object.keys(entity).filter(k => k !== "id" && k !== "type").slice(0, 3);
    return attrs.join(", ");
  };

  return (
    <DashboardLayout title="Données des entités">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Database className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Entités Orion Context Broker</CardTitle>
                  <CardDescription>
                    Données en temps réel collectées par vos appareils IoT
                  </CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => fetchEntities()}
                  disabled={isLoading}
                >
                  <RefreshCcw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                  Actualiser
                </Button>
                <Button onClick={() => navigate("/dashboard/entities/new")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nouvelle entité
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par ID d'entité..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Type d'entité" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  {entityTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : entities.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Aucune entité trouvée</p>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || typeFilter !== "all"
                    ? "Essayez de modifier vos filtres"
                    : "Les entités apparaîtront ici lorsque vos appareils enverront des données"}
                </p>
              </div>
            ) : (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID de l'entité</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Attributs</TableHead>
                      <TableHead>Aperçu</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entities.map((entity) => (
                      <TableRow key={entity.id}>
                        <TableCell>
                          <code className="text-sm font-mono">{entity.id}</code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{entity.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getAttributeCount(entity)} attributs
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
                            {getPreviewAttributes(entity) || "-"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => navigate(`/dashboard/entities/${encodeURIComponent(entity.id)}`)}
                              title="Voir"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDeleteDialog(entity)}
                              title="Supprimer"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Delete Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
              <AlertDialogDescription>
                Êtes-vous sûr de vouloir supprimer l'entité "{entityToDelete?.id}" ?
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
