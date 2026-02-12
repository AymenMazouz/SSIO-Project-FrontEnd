import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IDSPrediction } from "@/api/services/idsService";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, XOctagon, AlertCircle } from "lucide-react";

interface IDSThreatMeterProps {
  predictions: IDSPrediction[];
  attackRate: number;
  isRunning: boolean;
}

type ThreatLevel = "CRITIQUE" | "ÉLEVÉ" | "MOYEN" | "FAIBLE" | "AUCUN";

function getThreatLevel(attackRate: number, recentAttackRatio: number): ThreatLevel {
  const combined = attackRate * 0.4 + recentAttackRatio * 0.6;
  if (combined > 0.6) return "CRITIQUE";
  if (combined > 0.4) return "ÉLEVÉ";
  if (combined > 0.2) return "MOYEN";
  if (combined > 0.05) return "FAIBLE";
  return "AUCUN";
}

const THREAT_CONFIG: Record<ThreatLevel, { color: string; bg: string; icon: typeof XOctagon; ring: string }> = {
  CRITIQUE: { color: "text-red-400", bg: "bg-red-500", icon: XOctagon, ring: "ring-red-500/30" },
  "ÉLEVÉ": { color: "text-orange-400", bg: "bg-orange-500", icon: AlertTriangle, ring: "ring-orange-500/30" },
  MOYEN: { color: "text-amber-400", bg: "bg-amber-500", icon: AlertCircle, ring: "ring-amber-500/30" },
  FAIBLE: { color: "text-blue-400", bg: "bg-blue-500", icon: AlertCircle, ring: "ring-blue-500/30" },
  AUCUN: { color: "text-emerald-400", bg: "bg-emerald-500", icon: CheckCircle2, ring: "ring-emerald-500/30" },
};

export function IDSThreatMeter({ predictions, attackRate, isRunning }: IDSThreatMeterProps) {
  const { level, recentRatio } = useMemo(() => {
    // Calculate threat level based on recent events (last 50)
    const recent = predictions.slice(0, 50);
    const recentAttacks = recent.filter((p) => p.is_attack).length;
    const recentRatio = recent.length > 0 ? recentAttacks / recent.length : 0;
    return {
      level: getThreatLevel(attackRate, recentRatio),
      recentRatio,
    };
  }, [predictions, attackRate]);

  const config = THREAT_CONFIG[level];
  const ThreatIcon = config.icon;
  const gaugePercent =
    level === "CRITIQUE" ? 95 :
    level === "ÉLEVÉ" ? 75 :
    level === "MOYEN" ? 50 :
    level === "FAIBLE" ? 25 : 5;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Niveau de menace</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-4 py-4">
          {/* Threat level icon */}
          <div
            className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center ring-4",
              config.ring,
              config.bg + "/10",
              isRunning && level !== "AUCUN" && "animate-pulse"
            )}
          >
            <ThreatIcon className={cn("h-10 w-10", config.color)} />
          </div>

          {/* Label */}
          <div className="text-center space-y-1">
            <p className={cn("text-2xl font-bold", config.color)}>{level}</p>
            <p className="text-xs text-muted-foreground">
              {(recentRatio * 100).toFixed(0)}% attaques récentes
            </p>
          </div>

          {/* Gauge bar */}
          <div className="w-full space-y-1.5">
            <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-700", config.bg)}
                style={{ width: `${gaugePercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-muted-foreground px-1">
              <span>Faible</span>
              <span>Moyen</span>
              <span>Élevé</span>
              <span>Critique</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
