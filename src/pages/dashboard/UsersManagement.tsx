import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { userService } from "@/api/services/userService";
import type { UserListItem } from "@/api/types";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";
import { Loader2 } from "lucide-react";

const columns = [
  { key: "id", label: "Identifiant" },
  { key: "username", label: "Nom d'utilisateur" },
  { key: "email", label: "Email" },
  { key: "enabled", label: "Status", type: "status" as const },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "Identifiant", type: "text" },
  { key: "username", label: "Nom d'utilisateur", type: "text" },
  { key: "email", label: "Email", type: "text" },
  { key: "enabled", label: "Status", type: "select", options: ["Actif", "Inactif"] },
];

export default function UsersManagement() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await userService.list();
      setUsers(data);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de charger les utilisateurs", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdd = () => {
    navigate("/dashboard/users/new");
  };

  const handleView = (user: UserListItem) => {
    navigate(`/dashboard/users/${user.id}`);
  };

  const handleEdit = (user: UserListItem) => {
    navigate(`/dashboard/users/edit/${user.id}`);
  };

  const handleDelete = (user: UserListItem) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedUser) return;
    
    try {
      setIsDeleting(true);
      await userService.delete(selectedUser.id);
      setUsers(users.filter((u) => u.id !== selectedUser.id));
      toast({ title: "Succès", description: "Utilisateur supprimé avec succès" });
      setDeleteOpen(false);
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible de supprimer l'utilisateur", variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  // Transform data for display (enabled -> status text)
  const transformedUsers = users.map((user) => ({
    ...user,
    enabled: user.enabled ? "Actif" : "Inactif",
  }));

  if (isLoading) {
    return (
      <DashboardLayout title="Gestion des utilisateurs">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Gestion des utilisateurs">
      <DataTable
        columns={columns}
        data={transformedUsers}
        onAdd={handleAdd}
        addLabel="Ajouter"
        filterFields={filterFields}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        exportFilename="utilisateurs"
        exportTitle="Liste des utilisateurs"
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer l'utilisateur"
        description={`Êtes-vous sûr de vouloir supprimer l'utilisateur "${selectedUser?.username}" ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
