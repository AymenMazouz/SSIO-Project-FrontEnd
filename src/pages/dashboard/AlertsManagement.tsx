import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmDialog } from "@/components/dashboard/DeleteConfirmDialog";
import { mockAlerts } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { FilterField } from "@/components/dashboard/FilterPanel";

const columns = [
  { key: "id", label: "ID" },
  { key: "date", label: "Date" },
  { key: "type", label: "Type" },
  { key: "severity", label: "Sévérité", type: "status" as const },
  { key: "description", label: "Description" },
  { key: "status", label: "Status", type: "status" as const },
  { key: "actions", label: "Actions", type: "actions" as const },
];

const filterFields: FilterField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "date", label: "Date", type: "text" },
  { key: "type", label: "Type", type: "select", options: ["Sécurité", "Système", "Connectivité", "Performance"] },
  { key: "severity", label: "Sévérité", type: "select", options: ["Critique", "Haute", "Moyenne", "Basse"] },
  { key: "description", label: "Description", type: "text" },
  { key: "status", label: "Status", type: "select", options: ["Non traité", "En cours", "Résolu"] },
];

export default function AlertsManagement() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const navigate = useNavigate();
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleView = (alert: any) => {
    navigate(`/dashboard/alerts/${alert.id}`);
  };

  const handleEdit = (alert: any) => {
    navigate(`/dashboard/alerts/edit/${alert.id}`);
  };

  const handleDelete = (alert: any) => {
    setSelectedAlert(alert);
    setDeleteOpen(true);
  };

  // Les éditions se font désormais dans la page dédiée (/dashboard/alerts/*)

  const confirmDelete = () => {
    setAlerts(alerts.filter((a) => a.id !== selectedAlert.id));
    toast({ title: "Succès", description: "Alerte archivée avec succès" });
    setDeleteOpen(false);
  };

  return (
    <DashboardLayout title="Gestion des alertes">
      <DataTable
        columns={columns}
        data={alerts}
        filterFields={filterFields}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Navigation vers les pages de détail / édition */}

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Archiver l'alerte"
        description={`Êtes-vous sûr de vouloir archiver l'alerte ${selectedAlert?.id} ? Cette action est irréversible.`}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
}
