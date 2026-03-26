import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Cpu, Bell, AlertTriangle, Database } from "lucide-react";
import { userService } from "@/api/services/userService";
import { deviceService } from "@/api/services/iotService";
import { idsService } from "@/api/services/idsService";
import { orionService } from "@/api/services/orionService";
import { useIDSStream } from "@/hooks/useIDSStream";
import { useAlertStore } from "@/stores/alertStore";
import { IDSThreatMeter } from "@/components/ids/IDSThreatMeter";
import { IDSAttackDistribution } from "@/components/ids/IDSAttackDistribution";
import { IDSTopAttackers } from "@/components/ids/IDSTopAttackers";
import { useDashboardPrefs } from "@/pages/dashboard/Customization";
import type { Entity } from "@/api/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Overview() {
  const prefs = useDashboardPrefs();

  // ── Real-time stats ─────────────────────────────────
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users-list"],
    queryFn: userService.list,
    retry: 1,
  });

  const { data: devices, isLoading: devicesLoading } = useQuery({
    queryKey: ["devices-list"],
    queryFn: deviceService.list,
    retry: 1,
  });

  const alerts = useAlertStore((s) => s.alerts);

  const { data: idsStats } = useQuery({
    queryKey: ["ids-stats"],
    queryFn: idsService.getStats,
    refetchInterval: 5000,
    retry: 1,
  });

  const { data: health } = useQuery({
    queryKey: ["ids-health"],
    queryFn: idsService.getHealth,
    refetchInterval: 5000,
    retry: 1,
  });

  const isRunning = health?.is_running ?? false;

  // ── IDS predictions (stream + historical) ───────────
  const { predictions: streamPredictions, connected } = useIDSStream(isRunning);

  const { data: historicalData } = useQuery({
    queryKey: ["ids-predictions"],
    queryFn: () => idsService.getPredictions(200),
    refetchInterval: isRunning ? 5000 : 30000,
    retry: 1,
  });

  const allPredictions = (() => {
    const streamMap = new Map(streamPredictions.map((p) => [p.timestamp, p]));
    const historical = historicalData?.predictions ?? [];
    for (const h of historical) {
      const existing = streamMap.get(h.timestamp);
      if (!existing) {
        streamMap.set(h.timestamp, h);
        continue;
      }

      streamMap.set(h.timestamp, {
        ...h,
        ...existing,
        flow: existing.flow ?? h.flow,
        flow_features: existing.flow_features ?? h.flow_features,
      });
    }
    return Array.from(streamMap.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  })();

  const usersCount = users?.length ?? 0;
  const devicesCount = devices?.count ?? 0;
  const alertsCount = alerts.length;
  const intrusionsCount = idsStats?.total_attacks ?? 0;

  return (
    <DashboardLayout title="Overview">
      <div className="space-y-6">
        {/* Stats Cards */}
        {prefs.widgets.statsCards && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Utilisateurs"
              value={usersLoading ? "..." : usersCount}
              icon={Users}
            />
            <StatsCard
              title="Objets IoT"
              value={devicesLoading ? "..." : devicesCount}
              icon={Cpu}
              iconClassName="bg-info/10 text-info"
            />
            <StatsCard
              title="Alertes"
              value={alertsCount}
              icon={Bell}
              iconClassName="bg-warning/10 text-warning"
            />
            <StatsCard
              title="Intrusions détectées"
              value={intrusionsCount}
              icon={AlertTriangle}
              iconClassName="bg-destructive/10 text-destructive"
            />
          </div>
        )}

        {/* Charts Row: Threat Meter + Top Menaces | Attack Distribution */}
        {(prefs.widgets.threatMeter || prefs.widgets.topMenaces || prefs.widgets.attackDistribution) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              {prefs.widgets.threatMeter && (
                <IDSThreatMeter
                  predictions={allPredictions}
                  attackRate={idsStats?.attack_rate ?? 0}
                  isRunning={isRunning}
                />
              )}
              {prefs.widgets.topMenaces && (
                <IDSTopAttackers predictions={allPredictions} />
              )}
            </div>
            {prefs.widgets.attackDistribution && (
              <IDSAttackDistribution predictions={allPredictions} />
            )}
          </div>
        )}

        {/* Entités Orion Context Broker */}
        {prefs.widgets.orionEntities && <OrionEntitiesChart />}
      </div>
    </DashboardLayout>
  );
}

// ── Orion Entities Chart ─────────────────────────────────
const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--info))",
  "hsl(var(--success))",
  "hsl(var(--warning))",
  "hsl(var(--destructive))",
  "#a855f7",
  "#06b6d4",
  "#ec4899",
];

function OrionEntitiesChart() {
  const { data: entities, isLoading } = useQuery({
    queryKey: ["orion-entities"],
    queryFn: () => orionService.list(),
    refetchInterval: 5000,
    retry: 1,
  });

  // Extract numeric attributes from entities and build chart data
  const { chartData, attrKeys } = useMemo(() => {
    if (!entities || entities.length === 0) return { chartData: [], attrKeys: [] };

    const attrSet = new Set<string>();
    const data = entities.map((entity: Entity) => {
      const row: Record<string, any> = { name: entity.id };
      for (const [key, attr] of Object.entries(entity)) {
        if (key === "id" || key === "type") continue;
        if (typeof attr === "object" && attr !== null && "value" in attr) {
          const numVal = Number(attr.value);
          if (!isNaN(numVal)) {
            row[key] = numVal;
            attrSet.add(key);
          }
        }
      }
      return row;
    });

    return { chartData: data, attrKeys: Array.from(attrSet) };
  }, [entities]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Entités Orion Context Broker</CardTitle>
              <CardDescription>
                Données en temps réel collectées par vos appareils IoT
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {entities?.length ?? 0} entité{(entities?.length ?? 0) !== 1 ? "s" : ""}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
            Chargement des données...
          </div>
        ) : chartData.length === 0 || attrKeys.length === 0 ? (
          <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground text-sm gap-2">
            <Database className="h-10 w-10 opacity-40" />
            <p>Aucune donnée numérique disponible</p>
            <p className="text-xs">Les données apparaîtront lorsque vos appareils enverront des mesures</p>
          </div>
        ) : (
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="name"
                  className="text-muted-foreground"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis className="text-muted-foreground" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                {attrKeys.map((key, i) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={key}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
