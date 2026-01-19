import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { mockRoles } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";

const columns = [
  { key: "id", label: "ID" },
  { key: "name", label: "Nom du rôle" },
  { key: "description", label: "Description" },
  { key: "permissions", label: "Permissions" },
  { key: "userCount", label: "Utilisateurs" },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "name", label: "Nom du rôle", type: "text" },
  { key: "description", label: "Description", type: "text" },
];

// Transform data to display permissions as string
const transformRoles = (roles: typeof mockRoles) => 
  roles.map((role) => ({
    ...role,
    permissions: role.permissions.join(", "),
  }));

export default function RolesManagement() {
  const [roles, setRoles] = useState(mockRoles);
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleAdd = () => {
    navigate("/dashboard/roles/new");
  };

  const handleView = (role: any) => {
    navigate(`/dashboard/roles/${role.id}`);
  };

  const handleEdit = (role: any) => {
    navigate(`/dashboard/roles/edit/${role.id}`);
  };

  const handleDelete = (role: any) => {
    setSelectedRole(role);
    setDeleteOpen(true);
  };

  // Création/édition gérées sur les pages dédiées (/dashboard/roles/*)

  const confirmDelete = () => {
    setRoles(roles.filter((r) => r.id !== selectedRole.id));
    toast({ title: "Succès", description: "Rôle supprimé avec succès" });
    setDeleteOpen(false);
  };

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
      />

      {/* Navigation vers les pages de création / détail / édition */}

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer le rôle"
        description={`Êtes-vous sûr de vouloir supprimer le rôle "${selectedRole?.name}" ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
