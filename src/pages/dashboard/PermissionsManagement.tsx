import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";
import { permissionService } from "@/api/services/permissionService";
import type { Permission } from "@/api/types";
import { Loader2 } from "lucide-react";

const columns = [
  { key: "id", label: "ID" },
  { key: "name", label: "Nom" },
  { key: "action", label: "Action" },
  { key: "resource", label: "Ressource" },
  { key: "description", label: "Description" },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "name", label: "Nom", type: "text" },
  { key: "action", label: "Action", type: "select", options: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
  { key: "resource", label: "Ressource", type: "text" },
];

export default function PermissionsManagement() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchPermissions = async () => {
    try {
      setIsLoading(true);
      const data = await permissionService.list();
      setPermissions(data);
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de charger les permissions";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  const handleAdd = () => {
    navigate("/dashboard/permissions/new");
  };

  const handleView = (permission: Permission) => {
    navigate(`/dashboard/permissions/${permission.id}`);
  };

  const handleEdit = (permission: Permission) => {
    navigate(`/dashboard/permissions/edit/${permission.id}`);
  };

  const handleDelete = (permission: Permission) => {
    setSelectedPermission(permission);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedPermission) return;
    
    try {
      setIsDeleting(true);
      await permissionService.delete(selectedPermission.id);
      setPermissions(permissions.filter((p) => p.id !== selectedPermission.id));
      toast({ title: "Succès", description: "Permission supprimée avec succès" });
      setDeleteOpen(false);
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de supprimer la permission";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Gestion des permissions">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Gestion des permissions">
      <DataTable
        columns={columns}
        data={permissions}
        onAdd={handleAdd}
        addLabel="Ajouter"
        filterFields={filterFields}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        exportFilename="permissions"
        exportTitle="Liste des permissions"
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer la permission"
        description={`Êtes-vous sûr de vouloir supprimer la permission "${selectedPermission?.name}" ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
