import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusStyle = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    
    if (["actif", "en ligne", "résolu", "active"].includes(normalizedStatus)) {
      return "bg-success/10 text-success border-success/20";
    }
    if (["inactif", "hors ligne", "non traité"].includes(normalizedStatus)) {
      return "bg-destructive/10 text-destructive border-destructive/20";
    }
    if (["en attente", "maintenance", "en cours"].includes(normalizedStatus)) {
      return "bg-warning/10 text-warning border-warning/20";
    }
    if (["haute", "critique"].includes(normalizedStatus)) {
      return "bg-destructive/10 text-destructive border-destructive/20";
    }
    if (["moyenne"].includes(normalizedStatus)) {
      return "bg-warning/10 text-warning border-warning/20";
    }
    if (["basse"].includes(normalizedStatus)) {
      return "bg-info/10 text-info border-info/20";
    }
    
    return "bg-muted text-muted-foreground border-muted";
  };

  return (
    <Badge variant="outline" className={cn(getStatusStyle(status), className)}>
      {status}
    </Badge>
  );
}
