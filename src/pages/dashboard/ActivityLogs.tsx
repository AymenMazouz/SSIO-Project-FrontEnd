import { useState, useEffect, useRef, useMemo } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { logService } from "@/api/services/logService";
import { useActivityLogsStream } from "@/hooks/useActivityLogsStream";
import type { ActivityLog } from "@/api/types";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ExportButtons } from "@/components/dashboard/ExportButtons";
import {
  Search,
  Loader2,
  Radio,
  ChevronLeft,
  ChevronRight,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Authentication", "Users", "Roles", "Permissions", "IoT", "Orion", "System"] as const;
const SEVERITIES = ["info", "warning", "error"] as const;
const PAGE_SIZE = 20;

const severityConfig = {
  info: {
    label: "Info",
    className: "bg-success/10 text-success border-success/20",
    icon: CheckCircle,
  },
  warning: {
    label: "Warning",
    className: "bg-warning/10 text-warning border-warning/20",
    icon: AlertTriangle,
  },
  error: {
    label: "Erreur",
    className: "bg-destructive/10 text-destructive border-destructive/20",
    icon: XCircle,
  },
};

const categoryColors: Record<string, string> = {
  Authentication: "bg-primary/10 text-primary border-primary/20",
  Users: "bg-info/10 text-info border-info/20",
  Roles: "bg-warning/10 text-warning border-warning/20",
  Permissions: "bg-success/10 text-success border-success/20",
  IoT: "bg-accent text-accent-foreground border-accent",
  Orion: "bg-secondary text-secondary-foreground border-secondary",
  System: "bg-muted text-muted-foreground border-muted",
};

export default function ActivityLogs() {
  const [historicalLogs, setHistoricalLogs] = useState<ActivityLog[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [isLive, setIsLive] = useState(true);

  const tableTopRef = useRef<HTMLDivElement>(null);

  // SSE stream
  const { logs: streamLogs, connected, clear: clearStream } = useActivityLogsStream(isLive);

  // Fetch historical logs
  const fetchLogs = async (page: number = 0) => {
    try {
      setIsLoading(true);
      const data = await logService.list(PAGE_SIZE, page * PAGE_SIZE);
      setHistoricalLogs(data.logs);
      setTotal(data.total);
    } catch {
      toast({ title: "Erreur", description: "Impossible de charger les journaux d'activité", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(currentPage);
  }, [currentPage]);

  // Merge stream logs with historical (stream logs take priority)
  const allLogs = useMemo(() => {
    const logMap = new Map<string, ActivityLog>();
    for (const log of streamLogs) {
      logMap.set(log.id, log);
    }
    for (const log of historicalLogs) {
      if (!logMap.has(log.id)) {
        logMap.set(log.id, log);
      }
    }
    return Array.from(logMap.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [streamLogs, historicalLogs]);

  // Apply local filters
  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      const matchesSearch =
        !search ||
        log.message.toLowerCase().includes(search.toLowerCase()) ||
        log.username.toLowerCase().includes(search.toLowerCase());

      const matchesCategory = categoryFilter === "all" || log.category === categoryFilter;
      const matchesSeverity = severityFilter === "all" || log.severity === severityFilter;

      return matchesSearch && matchesCategory && matchesSeverity;
    });
  }, [allLogs, search, categoryFilter, severityFilter]);

  // Stats
  const stats = useMemo(() => {
    const infoCount = allLogs.filter((l) => l.severity === "info").length;
    const warningCount = allLogs.filter((l) => l.severity === "warning").length;
    const errorCount = allLogs.filter((l) => l.severity === "error").length;
    const avgDuration =
      allLogs.length > 0
        ? Math.round(allLogs.reduce((sum, l) => sum + l.durationMs, 0) / allLogs.length)
        : 0;
    return { total: allLogs.length, infoCount, warningCount, errorCount, avgDuration };
  }, [allLogs]);

  // Pagination (for historical mode)
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleRefresh = () => {
    clearStream();
    fetchLogs(currentPage);
  };

  const formatTimestamp = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Export columns (visible fields only)
  const exportColumns = [
    { key: "timestamp", label: "Date" },
    { key: "username", label: "Utilisateur" },
    { key: "message", label: "Message" },
    { key: "category", label: "Catégorie" },
    { key: "severity", label: "Sévérité" },
    { key: "statusCode", label: "Code HTTP" },
    { key: "durationMs", label: "Durée (ms)" },
  ];

  if (isLoading && historicalLogs.length === 0) {
    return (
      <DashboardLayout title="Journal d'activité">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Journal d'activité">
      <div className="space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatsCard
            title="Total"
            value={stats.total}
            icon={Activity}
            iconClassName="bg-primary/10 text-primary"
          />
          <StatsCard
            title="Succès"
            value={stats.infoCount}
            icon={CheckCircle}
            iconClassName="bg-success/10 text-success"
          />
          <StatsCard
            title="Avertissements"
            value={stats.warningCount}
            icon={AlertTriangle}
            iconClassName="bg-warning/10 text-warning"
          />
          <StatsCard
            title="Erreurs"
            value={stats.errorCount}
            icon={XCircle}
            iconClassName="bg-destructive/10 text-destructive"
          />
          <StatsCard
            title="Latence moy."
            value={`${stats.avgDuration}ms`}
            icon={Clock}
            iconClassName="bg-info/10 text-info"
          />
        </div>

        {/* Controls bar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              {/* Left: search + filters */}
              <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full lg:w-auto">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Sévérité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    {SEVERITIES.map((sev) => (
                      <SelectItem key={sev} value={sev}>
                        {severityConfig[sev].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Right: live toggle + refresh + export */}
              <div className="flex gap-2 items-center shrink-0">
                <Button
                  variant={isLive ? "default" : "outline"}
                  size="sm"
                  onClick={() => setIsLive(!isLive)}
                  className="gap-2"
                >
                  {isLive ? (
                    <>
                      <Radio className="h-3.5 w-3.5" />
                      Live
                      {connected ? (
                        <Wifi className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <WifiOff className="h-3.5 w-3.5" />
                      )}
                    </>
                  ) : (
                    <>
                      <Radio className="h-3.5 w-3.5" />
                      Activer le live
                    </>
                  )}
                </Button>
                <Button variant="outline" size="icon" onClick={handleRefresh} title="Rafraîchir">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <ExportButtons
                  data={filteredLogs.map((log) => ({
                    ...log,
                    timestamp: formatTimestamp(log.timestamp),
                  }))}
                  columns={exportColumns}
                  filename="journal-activite"
                  title="Journal d'activité"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live indicator */}
        {isLive && connected && (
          <div className="flex items-center gap-2 text-sm text-success">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
            </span>
            Connecté en temps réel — les nouveaux événements apparaissent automatiquement
          </div>
        )}

        {/* Table */}
        <div ref={tableTopRef} className="rounded-lg border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold w-[160px]">Date</TableHead>
                <TableHead className="font-semibold w-[120px]">Utilisateur</TableHead>
                <TableHead className="font-semibold">Message</TableHead>
                <TableHead className="font-semibold w-[130px]">Catégorie</TableHead>
                <TableHead className="font-semibold w-[100px]">Sévérité</TableHead>
                <TableHead className="font-semibold w-[80px] text-center">Code</TableHead>
                <TableHead className="font-semibold w-[90px] text-right">Latence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucun journal d'activité disponible
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log, index) => {
                  const sevConfig = severityConfig[log.severity];
                  const SevIcon = sevConfig.icon;
                  const isNew = isLive && index < streamLogs.length && index < 3;
                  return (
                    <TableRow
                      key={log.id}
                      className={cn(
                        "transition-colors duration-500",
                        isNew && "bg-primary/5"
                      )}
                    >
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatTimestamp(log.timestamp)}
                      </TableCell>
                      <TableCell className="font-medium text-sm">{log.username}</TableCell>
                      <TableCell className="text-sm">{log.message}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn("text-xs", categoryColors[log.category])}
                        >
                          {log.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn("text-xs gap-1", sevConfig.className)}
                        >
                          <SevIcon className="h-3 w-3" />
                          {sevConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={cn(
                            "text-xs font-mono font-medium",
                            log.statusCode >= 400
                              ? "text-destructive"
                              : log.statusCode >= 300
                              ? "text-warning"
                              : "text-success"
                          )}
                        >
                          {log.statusCode}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {log.durationMs}ms
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {filteredLogs.length} résultat{filteredLogs.length !== 1 ? "s" : ""} affichés
            {total > 0 && ` — ${total} total`}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  onClick={() => setCurrentPage(page)}
                  className="w-8 h-8"
                >
                  {page + 1}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage >= totalPages - 1 || totalPages === 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
