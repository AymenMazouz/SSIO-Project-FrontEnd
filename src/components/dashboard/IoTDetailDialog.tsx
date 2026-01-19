import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "./StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Cpu, MapPin, Clock, Tag } from "lucide-react";

interface IoTDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: any;
}

export function IoTDetailDialog({ open, onOpenChange, item }: IoTDetailDialogProps) {
  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Détails de l'objet IoT</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Cpu className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">{item.name}</h3>
              <p className="text-muted-foreground">{item.id}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Tag className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Type</p>
                <Badge variant="secondary">{item.type}</Badge>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Emplacement</p>
                <p className="font-medium">{item.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Dernière activité</p>
                <p className="font-medium">{item.lastActivity}</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Statut</p>
              <StatusBadge status={item.status} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
