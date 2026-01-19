import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export default function IntrusionDetection() {
  return (
    <DashboardLayout title="Détection d'intrusion">
      <Card className="h-[400px] flex items-center justify-center">
        <CardContent className="text-center">
          <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-success" />
          <h2 className="text-2xl font-semibold mb-2">Aucune intrusion détectée</h2>
          <p className="text-muted-foreground">
            Le système surveille activement votre réseau IoT.
            <br />
            Vous serez alerté immédiatement en cas d'activité suspecte.
          </p>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
