import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { mockUsers } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";

const columns = [
  { key: "id", label: "Identifiant" },
  { key: "status", label: "Status", type: "status" as const },
  { key: "lastName", label: "Nom" },
  { key: "firstName", label: "Prénom" },
  { key: "email", label: "Email" },
  { key: "role", label: "Rôle" },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "Identifiant", type: "text" },
  { key: "firstName", label: "Prénom", type: "text" },
  { key: "lastName", label: "Nom", type: "text" },
  { key: "email", label: "Email", type: "text" },
  { key: "status", label: "Status", type: "select", options: ["Actif", "Inactif", "En attente"] },
  { key: "role", label: "Rôle", type: "select", options: ["Administrateur", "Opérateur", "Lecteur"] },
  { key: "organization", label: "Organisation", type: "select", options: ["SSIO", "Tech Corp", "Industrie SA"] },
];

export default function UsersManagement() {
  const [users, setUsers] = useState(mockUsers);
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleAdd = () => {
    navigate("/dashboard/users/new");
  };

  const handleView = (user: any) => {
    navigate(`/dashboard/users/${user.id}`);
  };

  const handleEdit = (user: any) => {
    navigate(`/dashboard/users/edit/${user.id}`);
  };

  const handleDelete = (user: any) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  // Création/édition gérées sur les pages dédiées (/dashboard/users/*)

  const confirmDelete = () => {
    setUsers(users.filter((u) => u.id !== selectedUser.id));
    toast({ title: "Succès", description: "Utilisateur supprimé avec succès" });
    setDeleteOpen(false);
  };

  return (
    <DashboardLayout title="Gestion des utilisateurs">
      <DataTable
        columns={columns}
        data={users}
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
        title="Supprimer l'utilisateur"
        description={`Êtes-vous sûr de vouloir supprimer l'utilisateur ${selectedUser?.firstName} ${selectedUser?.lastName} ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
