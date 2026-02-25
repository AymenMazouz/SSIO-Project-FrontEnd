import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "@/hooks/use-toast";
import { Palette, LayoutGrid, Monitor } from "lucide-react";

// ── Persistence helpers ──────────────────────────────────
const STORAGE_KEY = "ssio-dashboard-prefs";

interface DashboardPrefs {
  widgets: {
    statsCards: boolean;
    threatMeter: boolean;
    topMenaces: boolean;
    attackDistribution: boolean;
    orionEntities: boolean;
  };
}

const DEFAULT_PREFS: DashboardPrefs = {
  widgets: {
    statsCards: true,
    threatMeter: true,
    topMenaces: true,
    attackDistribution: true,
    orionEntities: true,
  },
};

function loadPrefs(): DashboardPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return DEFAULT_PREFS;
}

function savePrefs(prefs: DashboardPrefs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

// ── Export prefs hook for Overview page ──────────────────
export function useDashboardPrefs() {
  return loadPrefs();
}

// ── Main Component ───────────────────────────────────────
export default function Customization() {
  const { theme, toggleTheme } = useTheme();
  const [prefs, setPrefs] = useState<DashboardPrefs>(loadPrefs);

  const updateWidgets = (key: keyof DashboardPrefs["widgets"], value: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev, widgets: { ...prev.widgets, [key]: value } };
      savePrefs(next);
      return next;
    });
  };

  const handleReset = () => {
    setPrefs(DEFAULT_PREFS);
    savePrefs(DEFAULT_PREFS);
    toast({ title: "Réinitialisation", description: "Les préférences ont été remises par défaut" });
  };

  const widgetItems: { key: keyof DashboardPrefs["widgets"]; label: string; desc: string }[] = [
    { key: "statsCards", label: "Cartes de statistiques", desc: "Utilisateurs, IoT, Alertes, Intrusions" },
    { key: "threatMeter", label: "Niveau de menace", desc: "Indicateur du niveau de menace IDS" },
    { key: "topMenaces", label: "Top menaces", desc: "Classement des types d'attaques détectées" },
    { key: "attackDistribution", label: "Distribution des attaques", desc: "Graphiques de répartition des attaques" },
    { key: "orionEntities", label: "Entités Orion", desc: "Données temps réel du Context Broker" },
  ];

  return (
    <DashboardLayout title="Personnalisation">
      <div className="grid gap-6 max-w-2xl">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <CardTitle>Apparence</CardTitle>
            </div>
            <CardDescription>Personnalisez l'apparence de votre interface</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="dark-mode">Mode sombre</Label>
                <p className="text-sm text-muted-foreground">
                  Activer le thème sombre pour une meilleure lisibilité
                </p>
              </div>
              <Switch
                id="dark-mode"
                checked={theme === "dark"}
                onCheckedChange={toggleTheme}
              />
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Widgets */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-5 w-5 text-primary" />
              <CardTitle>Widgets du Dashboard</CardTitle>
            </div>
            <CardDescription>
              Choisissez les sections à afficher sur la page Overview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {widgetItems.map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <Label htmlFor={`widget-${item.key}`}>{item.label}</Label>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  id={`widget-${item.key}`}
                  checked={prefs.widgets[item.key]}
                  onCheckedChange={(v) => updateWidgets(item.key, v)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Monitor className="h-5 w-5 text-primary" />
              <CardTitle>Aperçu</CardTitle>
            </div>
            <CardDescription>Résumé de votre configuration actuelle</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Thème</p>
                <p className="font-medium">{theme === "dark" ? "Sombre" : "Clair"}</p>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Widgets actifs</p>
                <p className="font-medium">
                  {Object.values(prefs.widgets).filter(Boolean).length} / {Object.keys(prefs.widgets).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button variant="outline" onClick={handleReset} className="w-full">
          Réinitialiser par défaut
        </Button>
      </div>
    </DashboardLayout>
  );
}
