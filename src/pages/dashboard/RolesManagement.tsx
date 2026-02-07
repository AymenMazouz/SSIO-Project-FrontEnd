import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";
import { roleService } from "@/api/services/roleService";
import type { Role } from "@/api/types";
import { Loader2 } from "lucide-react";

const columns = [
  { key: "id", label: "ID" },
  { key: "name", label: "Nom du rôle" },
  { key: "is_internal", label: "Interne" },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "name", label: "Nom du rôle", type: "text" },
];

// Transform data for display
const transformRoles = (roles: Role[]) => 
  roles.map((role) => ({
    ...role,
    name: role.name || role.role_id || role.id,
    is_internal: role.is_internal ? "Oui" : "Non",
  }));

export default function RolesManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRoles = async () => {
    try {
      setIsLoading(true);
      const data = await roleService.list();
      setRoles(data);
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de charger les rôles";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleAdd = () => {
    navigate("/dashboard/roles/new");
  };

  const handleView = (role: Role) => {
    navigate(`/dashboard/roles/${role.id}`);
  };

  const handleEdit = (role: Role) => {
    navigate(`/dashboard/roles/edit/${role.id}`);
  };

  const handleDelete = (role: Role) => {
    setSelectedRole(role);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRole) return;
    
    try {
      setIsDeleting(true);
      await roleService.delete(selectedRole.id);
      setRoles(roles.filter((r) => r.id !== selectedRole.id));
      toast({ title: "Succès", description: "Rôle supprimé avec succès" });
      setDeleteOpen(false);
    } catch (error: any) {
      const message = error.response?.data?.message || "Impossible de supprimer le rôle";
      toast({ title: "Erreur", description: message, variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Gestion des rôles">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Gestion des rôles">
      <DataTable
        columns={columns}
        data={transformRoles(roles)}
        onAdd={handleAdd}
        addLabel="Ajouter"
        filterFields={filterFields}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        exportFilename="roles"
        exportTitle="Liste des rôles"
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer le rôle"
        description={`Êtes-vous sûr de vouloir supprimer le rôle "${selectedRole?.name || selectedRole?.id}" ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
