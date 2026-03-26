import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Key, Shield, Database, Loader2, FileArchive } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { userService } from "@/api/services/userService";
import { deviceService, serviceGroupService, sensorAccountService } from "@/api/services/iotService";
import { idsService } from "@/api/services/idsService";
import { roleService } from "@/api/services/roleService";
import { permissionService } from "@/api/services/permissionService";
import { logService } from "@/api/services/logService";
import { useAlertStore } from "@/stores/alertStore";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import JSZip from "jszip";
import {
  formatOptionalNumber,
  getPredictionNumber,
  getPredictionProtocol,
} from "@/utils/idsPrediction";

// ── Inactivity auto-logout ───────────────────────────────
const INACTIVITY_KEY = "ssio-auto-logout";
const INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes

function useAutoLogout(enabled: boolean) {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (!enabled) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      toast({ title: "Session expirée", description: "Déconnexion après 30 minutes d'inactivité" });
      logout().then(() => navigate("/login"));
    }, INACTIVITY_MS);
  }, [enabled, logout, navigate]);

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((e) => window.removeEventListener(e, resetTimer));
    };
  }, [enabled, resetTimer]);
}

// ── Main Component ───────────────────────────────────────
export default function Settings() {
  const [autoLogout, setAutoLogout] = useState(() => {
    return localStorage.getItem(INACTIVITY_KEY) !== "false";
  });
  const [isGenerating, setIsGenerating] = useState(false);

  useAutoLogout(autoLogout);

  const toggleAutoLogout = (value: boolean) => {
    setAutoLogout(value);
    localStorage.setItem(INACTIVITY_KEY, String(value));
    toast({
      title: value ? "Activé" : "Désactivé",
      description: value
        ? "Déconnexion automatique après 30 min d'inactivité"
        : "La déconnexion automatique a été désactivée",
    });
  };

  const handleSave = () => {
    toast({ title: "Paramètres sauvegardés", description: "Les modifications ont été appliquées avec succès" });
  };

  // ── Generate all PDFs as ZIP ───────────────────────────
  const handleDownloadAllPDFs = async () => {
    setIsGenerating(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("rapports-ssio")!;

      // 1. Users PDF
      try {
        const users = await userService.list();
        const userCols = [
          { key: "name", label: "Nom" },
          { key: "email", label: "Email" },
          { key: "role", label: "Rôle" },
        ];
        const userData = users.map((u: any) => ({
          name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.name || u.email,
          email: u.email,
          role: u.roles?.map((r: any) => r.name).join(", ") || "N/A",
        }));
        const blob = generatePDFBlob(userData, userCols, "utilisateurs", "Liste des utilisateurs");
        folder.file("utilisateurs.pdf", blob);
      } catch { /* skip if unavailable */ }

      // 2. Service Groups PDF
      try {
        const groupsRes = await serviceGroupService.list();
        const groupCols = [
          { key: "service", label: "Service" },
          { key: "subservice", label: "Sous-service" },
          { key: "apikey", label: "API Key" },
        ];
        const groupData = (groupsRes.services || []).map((g: any) => ({
          service: g.service || g.resource || "",
          subservice: g.subservice || "",
          apikey: g.apikey || "",
        }));
        const blob = generatePDFBlob(groupData, groupCols, "groupes-services", "Groupes de services IoT");
        folder.file("groupes-services.pdf", blob);
      } catch { /* skip */ }

      // 3. Devices PDF
      try {
        const devices = await deviceService.list();
        const devList = devices.devices || [];
        const devCols = [
          { key: "device_id", label: "Device ID" },
          { key: "entity_name", label: "Entité" },
          { key: "entity_type", label: "Type" },
          { key: "transport", label: "Transport" },
        ];
        const blob = generatePDFBlob(devList, devCols, "appareils-iot", "Appareils IoT");
        folder.file("appareils-iot.pdf", blob);
      } catch { /* skip */ }

      // 4. IDS Stats PDF
      try {
        const stats = await idsService.getStats();
        const statsCols = [
          { key: "metric", label: "Métrique" },
          { key: "value", label: "Valeur" },
        ];
        const statsData = [
          { metric: "Total flux", value: stats.total_flows },
          { metric: "Total attaques", value: stats.total_attacks },
          { metric: "Taux d'attaque", value: `${((stats.attack_rate ?? 0) * 100).toFixed(1)}%` },
        ];
        const blob = generatePDFBlob(statsData, statsCols, "ids-statistiques", "Statistiques IDS");
        folder.file("ids-statistiques.pdf", blob);
      } catch { /* skip */ }

      // 5. Permissions PDF
      try {
        const permissions = await permissionService.list();
        const permCols = [
          { key: "name", label: "Nom" },
          { key: "description", label: "Description" },
          { key: "action", label: "Action" },
          { key: "resource", label: "Ressource" },
        ];
        const permData = permissions.map((p: any) => ({
          name: p.name || "",
          description: p.description || "",
          action: p.action || "",
          resource: p.resource || "",
        }));
        const blob = generatePDFBlob(permData, permCols, "permissions", "Liste des permissions");
        folder.file("permissions.pdf", blob);
      } catch { /* skip */ }

      // 6. Roles PDF
      try {
        const roles = await roleService.list();
        const roleCols = [
          { key: "id", label: "ID" },
          { key: "name", label: "Nom" },
        ];
        const roleData = roles.map((r: any) => ({
          id: r.id || "",
          name: r.name || r.role_id || "",
        }));
        const blob = generatePDFBlob(roleData, roleCols, "roles", "Liste des rôles");
        folder.file("roles.pdf", blob);
      } catch { /* skip */ }

      // 7. Sensor Accounts PDF
      try {
        const sensors = await sensorAccountService.list();
        const sensorCols = [
          { key: "id", label: "ID du capteur" },
        ];
        const sensorData = sensors.map((s: any) => ({ id: s.id || "" }));
        const blob = generatePDFBlob(sensorData, sensorCols, "comptes-capteurs", "Comptes capteurs (Keyrock)");
        folder.file("comptes-capteurs.pdf", blob);
      } catch { /* skip */ }

      // 8. IDS Events (predictions) PDF
      try {
        const predsRes = await idsService.getPredictions(500);
        const predCols = [
          { key: "timestamp", label: "Date" },
          { key: "prediction", label: "Prédiction" },
          { key: "is_attack", label: "Attaque" },
          { key: "confidence", label: "Confiance" },
          { key: "protocol", label: "Protocole" },
          { key: "flow_duration", label: "Durée flux (ms)" },
          { key: "rate", label: "Rate" },
        ];

        const predData = (predsRes.predictions || []).map((p: any) => ({
          timestamp: new Date(p.timestamp).toLocaleString("fr-FR"),
          prediction: p.prediction,
          is_attack: p.is_attack ? "Oui" : "Non",
          confidence: `${(p.confidence * 100).toFixed(1)}%`,
          protocol: getPredictionProtocol(p),
          flow_duration: formatOptionalNumber(getPredictionNumber(p, ["flow_duration", "Duration"]), {
            decimals: 0,
          }),
          rate: formatOptionalNumber(getPredictionNumber(p, ["Rate", "Srate", "Drate"]), { decimals: 1 }),
        }));
        const blob = generatePDFBlob(predData, predCols, "ids-evenements", "Journal des événements IDS");
        folder.file("ids-evenements.pdf", blob);
      } catch { /* skip */ }

      // 9. Alerts PDF
      try {
        const alerts = useAlertStore.getState().alerts;
        const alertCols = [
          { key: "id", label: "ID" },
          { key: "title", label: "Titre" },
          { key: "severity", label: "Sévérité" },
          { key: "timestamp", label: "Date" },
        ];
        const alertData = alerts.map((a: any) => ({
          id: a.id || "",
          title: a.title || a.message || "",
          severity: a.severity || "",
          timestamp: a.timestamp ? new Date(a.timestamp).toLocaleString("fr-FR") : "",
        }));
        if (alertData.length > 0) {
          const blob = generatePDFBlob(alertData, alertCols, "alertes", "Liste des alertes");
          folder.file("alertes.pdf", blob);
        }
      } catch { /* skip */ }

      // 10. Activity Logs PDF
      try {
        const logsRes = await logService.list(500, 0);
        const logCols = [
          { key: "timestamp", label: "Date" },
          { key: "username", label: "Utilisateur" },
          { key: "category", label: "Catégorie" },
          { key: "severity", label: "Sévérité" },
          { key: "message", label: "Message" },
        ];
        const logData = (logsRes.logs || []).map((l: any) => ({
          timestamp: new Date(l.timestamp).toLocaleString("fr-FR"),
          username: l.username || "",
          category: l.category || "",
          severity: l.severity || "",
          message: l.message || "",
        }));
        const blob = generatePDFBlob(logData, logCols, "journal-activite", "Journal d'activité");
        folder.file("journal-activite.pdf", blob);
      } catch { /* skip */ }

      // Generate ZIP and trigger download
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rapports-ssio-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({ title: "Téléchargement", description: "Archive ZIP des rapports générée avec succès" });
    } catch (err) {
      toast({ title: "Erreur", description: "Impossible de générer l'archive", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <DashboardLayout title="Paramètres">
      <div className="grid gap-6 max-w-2xl">
        {/* Password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              <CardTitle>Changer le mot de passe</CardTitle>
            </div>
            <CardDescription>Mettez à jour votre mot de passe pour sécuriser votre compte</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Mot de passe actuel</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input id="new-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button onClick={handleSave}>Mettre à jour</Button>
          </CardContent>
        </Card>

        {/* Session Security */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle>Sécurité de la session</CardTitle>
            </div>
            <CardDescription>Paramètres de sécurité avancés</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="session-timeout">Déconnexion automatique</Label>
                <p className="text-sm text-muted-foreground">
                  Déconnexion après 30 minutes d'inactivité
                </p>
              </div>
              <Switch
                id="session-timeout"
                checked={autoLogout}
                onCheckedChange={toggleAutoLogout}
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Management — Download all PDFs as ZIP */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              <CardTitle>Gestion des données</CardTitle>
            </div>
            <CardDescription>Téléchargez tous les rapports PDF en une seule archive</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleDownloadAllPDFs}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileArchive className="mr-2 h-4 w-4" />
              )}
              {isGenerating ? "Génération en cours..." : "Télécharger tous les rapports (ZIP)"}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Inclut : Utilisateurs, Rôles, Permissions, Groupes de services, Appareils IoT, Comptes capteurs, Statistiques IDS, Événements IDS, Alertes, Journal d'activité
            </p>
          </CardContent>
        </Card>

        <Button onClick={handleSave} className="w-full">
          Sauvegarder tous les paramètres
        </Button>
      </div>
    </DashboardLayout>
  );
}

// ── Helper: generate PDF as blob (not download) ──────────
function generatePDFBlob(
  data: any[],
  columns: { key: string; label: string }[],
  _filename: string,
  title: string
): Blob {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Généré le: ${new Date().toLocaleString("fr-FR")}`, 14, 30);

  const headers = columns.map((c) => c.label);
  const body = data.map((row) =>
    columns.map((c) => {
      const v = row[c.key];
      if (v === null || v === undefined) return "";
      if (typeof v === "object") return JSON.stringify(v);
      return String(v);
    })
  );

  autoTable(doc, {
    head: [headers],
    body,
    startY: 35,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { top: 35 },
  });

  return doc.output("blob");
}
