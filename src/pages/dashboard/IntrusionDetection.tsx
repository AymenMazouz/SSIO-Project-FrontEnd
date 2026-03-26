import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { idsService } from "@/api/services/idsService";
import { useIDSStream } from "@/hooks/useIDSStream";
import { IDSControlPanel } from "@/components/ids/IDSControlPanel";
import { IDSStatsCards } from "@/components/ids/IDSStatsCards";
import { IDSLiveFeed } from "@/components/ids/IDSLiveFeed";
import { IDSTimelineChart } from "@/components/ids/IDSTimelineChart";
import { IDSAttackDistribution } from "@/components/ids/IDSAttackDistribution";
import { IDSThreatMeter } from "@/components/ids/IDSThreatMeter";
import { IDSPredictionTable } from "@/components/ids/IDSPredictionTable";
import { IDSConfidenceChart } from "@/components/ids/IDSConfidenceChart";
import { IDSTopAttackers } from "@/components/ids/IDSTopAttackers";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  List,
  BarChart3,
  Radio,
} from "lucide-react";

export default function IntrusionDetection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState(false);

  // ── Health check (poll every 5s) ──────────────
  const { data: health } = useQuery({
    queryKey: ["ids-health"],
    queryFn: idsService.getHealth,
    refetchInterval: 5000,
    retry: 1,
  });

  // ── Stats (poll every 3s when running) ────────
  const { data: stats } = useQuery({
    queryKey: ["ids-stats"],
    queryFn: idsService.getStats,
    refetchInterval: health?.is_running ? 3000 : 10000,
    retry: 1,
  });

  const isRunning = health?.is_running ?? false;

  // ── SSE stream ────────────────────────────────
  const { predictions: streamPredictions, connected, clear: clearStream } = useIDSStream(isRunning);

  // ── Historical predictions (poll every 5s) ────
  const { data: historicalData } = useQuery({
    queryKey: ["ids-predictions"],
    queryFn: () => idsService.getPredictions(200),
    refetchInterval: isRunning ? 5000 : 30000,
    retry: 1,
  });

  // Merge stream predictions with historical for a complete view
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

  // Realtime session counts
  const realtimeAttacks = streamPredictions.filter((p) => p.is_attack).length;
  const realtimeFlows = streamPredictions.length;

  // ── Mutations ─────────────────────────────────
  const startMutation = useMutation({
    mutationFn: idsService.start,
    onSuccess: () => {
      toast({ title: "IDS démarré", description: "La génération de flux a commencé." });
      queryClient.invalidateQueries({ queryKey: ["ids-health"] });
      queryClient.invalidateQueries({ queryKey: ["ids-stats"] });
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de démarrer l'IDS.", variant: "destructive" });
    },
  });

  const stopMutation = useMutation({
    mutationFn: idsService.stop,
    onSuccess: () => {
      toast({ title: "IDS arrêté", description: "La génération de flux est arrêtée." });
      queryClient.invalidateQueries({ queryKey: ["ids-health"] });
      queryClient.invalidateQueries({ queryKey: ["ids-stats"] });
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible d'arrêter l'IDS.", variant: "destructive" });
    },
  });

  const resetMutation = useMutation({
    mutationFn: idsService.reset,
    onSuccess: () => {
      clearStream();
      toast({ title: "IDS réinitialisé", description: "Toutes les statistiques ont été remises à zéro." });
      queryClient.invalidateQueries({ queryKey: ["ids-health"] });
      queryClient.invalidateQueries({ queryKey: ["ids-stats"] });
      queryClient.invalidateQueries({ queryKey: ["ids-predictions"] });
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de réinitialiser.", variant: "destructive" });
    },
  });

  const handleStart = useCallback(async () => {
    setActionLoading(true);
    try {
      await startMutation.mutateAsync();
    } finally {
      setActionLoading(false);
    }
  }, [startMutation]);

  const handleStop = useCallback(async () => {
    setActionLoading(true);
    try {
      await stopMutation.mutateAsync();
    } finally {
      setActionLoading(false);
    }
  }, [stopMutation]);

  const handleReset = useCallback(async () => {
    setActionLoading(true);
    try {
      await resetMutation.mutateAsync();
    } finally {
      setActionLoading(false);
    }
  }, [resetMutation]);

  return (
    <DashboardLayout title="Système de Détection d'Intrusion">
      <div className="space-y-4">
        {/* ── Control Panel ── */}
        <IDSControlPanel
          isRunning={isRunning}
          isConnected={connected}
          modelLoaded={health?.model_loaded ?? false}
          generatorLoaded={health?.generator_loaded ?? false}
          onStart={handleStart}
          onStop={handleStop}
          onReset={handleReset}
          loading={actionLoading}
        />

        {/* ── Stats Cards ── */}
        <IDSStatsCards
          totalFlows={stats?.total_flows ?? 0}
          totalAttacks={stats?.total_attacks ?? 0}
          attackRate={stats?.attack_rate ?? 0}
          isRunning={isRunning}
          realtimeAttacks={realtimeAttacks}
          realtimeFlows={realtimeFlows}
        />

        {/* ── Tabs ── */}
        <Tabs defaultValue="live" className="w-full">
          <TabsList className="bg-slate-900 border border-slate-800 p-1">
            <TabsTrigger
              value="live"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 text-xs gap-1.5"
            >
              <Radio className="h-3.5 w-3.5" />
              LIVE FEED
              {isRunning && (
                <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-[9px] px-1.5 ml-1">
                  LIVE
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 text-xs gap-1.5"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              ANALYTIQUE
            </TabsTrigger>
            <TabsTrigger
              value="events"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 text-xs gap-1.5"
            >
              <List className="h-3.5 w-3.5" />
              ÉVÉNEMENTS
              <Badge
                variant="outline"
                className="border-slate-700 text-slate-500 text-[9px] px-1.5 ml-1"
              >
                {allPredictions.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* ═══ TAB : LIVE FEED ═══ */}
          <TabsContent value="live" className="mt-4 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Live events feed – takes 2 cols */}
              <div className="lg:col-span-2">
                <IDSLiveFeed predictions={allPredictions} maxItems={80} />
              </div>
              {/* Threat Meter */}
              <div className="space-y-4">
                <IDSThreatMeter
                  predictions={allPredictions}
                  attackRate={stats?.attack_rate ?? 0}
                  isRunning={isRunning}
                />
                <IDSTopAttackers predictions={allPredictions} />
              </div>
            </div>
            {/* Timeline */}
            <IDSTimelineChart predictions={allPredictions} />
          </TabsContent>

          {/* ═══ TAB : ANALYTICS ═══ */}
          <TabsContent value="analytics" className="mt-4 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <IDSAttackDistribution predictions={allPredictions} />
              <div className="space-y-4">
                <IDSConfidenceChart predictions={allPredictions} />
                <IDSTopAttackers predictions={allPredictions} />
              </div>
            </div>
            <IDSTimelineChart predictions={allPredictions} />
          </TabsContent>

          {/* ═══ TAB : EVENTS TABLE ═══ */}
          <TabsContent value="events" className="mt-4">
            <IDSPredictionTable predictions={allPredictions} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
