import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { mockIoTObjects } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";

const columns = [
  { key: "id", label: "ID Objet" },
  { key: "name", label: "Nom" },
  { key: "type", label: "Type" },
  { key: "status", label: "Status", type: "status" as const },
  { key: "lastActivity", label: "Dernière activité" },
  { key: "location", label: "Emplacement" },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "ID Objet", type: "text" },
  { key: "name", label: "Nom", type: "text" },
  { key: "type", label: "Type", type: "select", options: ["Capteur", "Caméra", "Détecteur", "Thermostat", "Serrure"] },
  { key: "status", label: "Status", type: "select", options: ["En ligne", "Hors ligne", "Maintenance"] },
  { key: "location", label: "Emplacement", type: "text" },
];

export default function IoTManagement() {
  const [items, setItems] = useState(mockIoTObjects);
  const navigate = useNavigate();
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleAdd = () => {
    navigate("/dashboard/iot/new");
  };

  const handleView = (item: any) => {
    navigate(`/dashboard/iot/${item.id}`);
  };

  const handleEdit = (item: any) => {
    navigate(`/dashboard/iot/edit/${item.id}`);
  };

  const handleDelete = (item: any) => {
    setSelectedItem(item);
    setDeleteOpen(true);
  };

  // Création/édition gérées sur les pages dédiées (/dashboard/iot/*)

  const confirmDelete = () => {
    setItems(items.filter((i) => i.id !== selectedItem.id));
    toast({ title: "Succès", description: "Objet IoT supprimé avec succès" });
    setDeleteOpen(false);
  };

  return (
    <DashboardLayout title="Gestion des objets IoT">
      <DataTable
        columns={columns}
        data={items}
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
        title="Supprimer l'objet IoT"
        description={`Êtes-vous sûr de vouloir supprimer l'objet "${selectedItem?.name}" ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
