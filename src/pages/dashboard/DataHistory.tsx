import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataTable } from "@/components/dashboard/DataTable";
import { mockHistory } from "@/data/mockData";
import { FilterField } from "@/components/dashboard/FilterPanel";

const columns = [
  { key: "id", label: "ID" },
  { key: "date", label: "Date" },
  { key: "object", label: "Objet" },
  { key: "eventType", label: "Type d'événement" },
  { key: "value", label: "Valeur" },
  { key: "user", label: "Utilisateur" },
];

const filterFields: FilterField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "date", label: "Date", type: "text" },
  { key: "object", label: "Objet", type: "text" },
  { key: "eventType", label: "Type d'événement", type: "select", options: ["Mesure", "Modification", "Accès", "Détection", "Alerte"] },
  { key: "value", label: "Valeur", type: "text" },
  { key: "user", label: "Utilisateur", type: "text" },
];

export default function DataHistory() {
  return (
    <DashboardLayout title="Historique des données">
      <DataTable
        columns={columns}
        data={mockHistory}
        filterFields={filterFields}
        exportFilename="historique-donnees-iot"
        exportTitle="Historique des données IoT"
      />
    </DashboardLayout>
  );
}
