import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "./StatusBadge";
import { AlertTriangle, Calendar, FileText, Tag } from "lucide-react";

interface AlertDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alert: any;
}

export function AlertDetailDialog({ open, onOpenChange, alert }: AlertDetailDialogProps) {
  if (!alert) return null;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critique": return "bg-destructive/10 text-destructive";
      case "Haute": return "bg-orange-500/10 text-orange-600";
      case "Moyenne": return "bg-warning/10 text-warning";
      case "Basse": return "bg-info/10 text-info";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Détails de l'alerte</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className={`h-16 w-16 rounded-full flex items-center justify-center ${getSeverityColor(alert.severity)}`}>
              <AlertTriangle className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{alert.type}</h3>
              <p className="text-muted-foreground">{alert.id}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
              <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="font-medium">{alert.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-medium">{alert.date}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Tag className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Sévérité</p>
                <StatusBadge status={alert.severity} />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Statut</p>
              <StatusBadge status={alert.status} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
