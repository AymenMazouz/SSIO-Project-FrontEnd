import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IDSPrediction } from "@/api/services/idsService";
import { cn } from "@/lib/utils";
import { Search, Filter, ChevronLeft, ChevronRight, Shield, ShieldAlert, Download, FileSpreadsheet, FileText } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/utils/exportUtils";
import {
  formatUnknownValue,
  formatOptionalNumber,
  getPredictionFeatureMap,
  getPredictionNumber,
  getPredictionProtocol,
  toFeatureExportKey,
  toFeatureExportLabel,
} from "@/utils/idsPrediction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface IDSPredictionTableProps {
  predictions: IDSPrediction[];
}

const ITEMS_PER_PAGE = 20;

export function IDSPredictionTable({ predictions }: IDSPredictionTableProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "attacks" | "benign">("all");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let items = predictions;

    // Filter by type
    if (filterType === "attacks") items = items.filter((p) => p.is_attack);
    if (filterType === "benign") items = items.filter((p) => !p.is_attack);

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter((p) => {
        const protocol = getPredictionProtocol(p).toLowerCase();
        return p.prediction.toLowerCase().includes(q) || protocol.includes(q);
      });
    }

    return items;
  }, [predictions, filterType, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const pageItems = filtered.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE);

  // Get unique event types
  const eventTypes = useMemo(() => {
    const types = new Set(predictions.map((p) => p.prediction));
    return Array.from(types).sort();
  }, [predictions]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Journal des événements</CardTitle>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Exporter
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    const baseCols = [
                      { key: "timestamp", label: "Horodatage" },
                      { key: "prediction", label: "Type" },
                      { key: "is_attack", label: "Classification" },
                      { key: "confidence", label: "Confiance" },
                      { key: "protocol", label: "Protocole" },
                      { key: "flow_duration", label: "Durée flux (ms)" },
                      { key: "rate", label: "Rate" },
                      { key: "header_length", label: "Header Length" },
                      { key: "tot_size", label: "Tot Size" },
                      { key: "iat", label: "IAT" },
                      { key: "syn_count", label: "SYN Count" },
                    ];

                    const featureKeys = new Set<string>();
                    filtered.forEach((p) => {
                      const featureMap = getPredictionFeatureMap(p);
                      Object.keys(featureMap).forEach((k) => featureKeys.add(k));
                    });

                    const dynamicFeatureCols = Array.from(featureKeys)
                      .sort((a, b) => a.localeCompare(b))
                      .map((featureKey) => ({
                        key: toFeatureExportKey(featureKey),
                        label: toFeatureExportLabel(featureKey),
                        sourceKey: featureKey,
                      }));

                    const exportCols = [
                      ...baseCols,
                      ...dynamicFeatureCols.map(({ key, label }) => ({ key, label })),
                    ];

                    const exportData = filtered.map((p) => {
                      const row: Record<string, string> = {
                      timestamp: new Date(p.timestamp).toLocaleString("fr-FR"),
                      prediction: p.prediction,
                      is_attack: p.is_attack ? "Attaque" : "Légitime",
                      confidence: `${(p.confidence * 100).toFixed(1)}%`,
                      protocol: getPredictionProtocol(p),
                      flow_duration: formatOptionalNumber(
                        getPredictionNumber(p, ["flow_duration", "Duration"]),
                        { decimals: 0 }
                      ),
                      rate: formatOptionalNumber(getPredictionNumber(p, ["Rate", "Srate", "Drate"]), { decimals: 1 }),
                      header_length: formatOptionalNumber(getPredictionNumber(p, ["Header_Length", "Header Length"]), {
                        decimals: 0,
                      }),
                      tot_size: formatOptionalNumber(getPredictionNumber(p, ["Tot size", "Tot_sum", "Tot sum"]), {
                        decimals: 0,
                      }),
                      iat: formatOptionalNumber(getPredictionNumber(p, ["IAT"]), { decimals: 3 }),
                      syn_count: formatOptionalNumber(getPredictionNumber(p, ["syn_count", "syn_flag_number"]), {
                        decimals: 0,
                      }),
                      };

                      const featureMap = getPredictionFeatureMap(p);
                      dynamicFeatureCols.forEach(({ key, sourceKey }) => {
                        row[key] = formatUnknownValue(featureMap[sourceKey]);
                      });

                      return row;
                    });
                    exportToExcel(exportData, exportCols, "ids-evenements");
                  }}
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Exporter en Excel
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    const exportCols = [
                      { key: "timestamp", label: "Horodatage" },
                      { key: "prediction", label: "Type" },
                      { key: "is_attack", label: "Classification" },
                      { key: "confidence", label: "Confiance" },
                      { key: "protocol", label: "Protocole" },
                      { key: "flow_duration", label: "Durée flux (ms)" },
                      { key: "rate", label: "Rate" },
                      { key: "header_length", label: "Header Length" },
                      { key: "tot_size", label: "Tot Size" },
                      { key: "iat", label: "IAT" },
                      { key: "syn_count", label: "SYN Count" },
                      { key: "ack_count", label: "ACK Count" },
                      { key: "fin_count", label: "FIN Count" },
                      { key: "rst_count", label: "RST Count" },
                      { key: "variance", label: "Variance" },
                      { key: "weight", label: "Weight" },
                    ];
                    const exportData = filtered.map((p) => ({
                      timestamp: new Date(p.timestamp).toLocaleString("fr-FR"),
                      prediction: p.prediction,
                      is_attack: p.is_attack ? "Attaque" : "Légitime",
                      confidence: `${(p.confidence * 100).toFixed(1)}%`,
                      protocol: getPredictionProtocol(p),
                      flow_duration: formatOptionalNumber(
                        getPredictionNumber(p, ["flow_duration", "Duration"]),
                        { decimals: 0 }
                      ),
                      rate: formatOptionalNumber(getPredictionNumber(p, ["Rate", "Srate", "Drate"]), { decimals: 1 }),
                      header_length: formatOptionalNumber(getPredictionNumber(p, ["Header_Length", "Header Length"]), {
                        decimals: 0,
                      }),
                      tot_size: formatOptionalNumber(getPredictionNumber(p, ["Tot size", "Tot_sum", "Tot sum"]), {
                        decimals: 0,
                      }),
                      iat: formatOptionalNumber(getPredictionNumber(p, ["IAT"]), { decimals: 3 }),
                      syn_count: formatOptionalNumber(getPredictionNumber(p, ["syn_count", "syn_flag_number"]), {
                        decimals: 0,
                      }),
                      ack_count: formatOptionalNumber(getPredictionNumber(p, ["ack_count", "ack_flag_number"]), {
                        decimals: 0,
                      }),
                      fin_count: formatOptionalNumber(getPredictionNumber(p, ["fin_count", "fin_flag_number"]), {
                        decimals: 0,
                      }),
                      rst_count: formatOptionalNumber(getPredictionNumber(p, ["rst_count", "rst_flag_number"]), {
                        decimals: 0,
                      }),
                      variance: formatOptionalNumber(getPredictionNumber(p, ["Variance"]), { decimals: 4 }),
                      weight: formatOptionalNumber(getPredictionNumber(p, ["Weight"]), { decimals: 2 }),
                    }));
                    exportToPDF(exportData, exportCols, "ids-evenements", "Journal des événements IDS", {
                      forceLandscape: true,
                    });
                  }}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Exporter en PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                className="h-8 w-48 pl-8 text-xs"
              />
            </div>
            <Select
              value={filterType}
              onValueChange={(v) => {
                setFilterType(v as "all" | "attacks" | "benign");
                setPage(0);
              }}
            >
              <SelectTrigger className="h-8 w-36 text-xs">
                <Filter className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">
                  Tous les types
                </SelectItem>
                <SelectItem value="attacks" className="text-xs text-red-400">
                  Attaques uniquement
                </SelectItem>
                <SelectItem value="benign" className="text-xs text-emerald-400">
                  Trafic légitime
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {/* Type badges */}
        {eventTypes.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {eventTypes.map((type) => {
              const count = predictions.filter((p) => p.prediction === type).length;
              const isAttack = predictions.find((p) => p.prediction === type)?.is_attack;
              return (
                <Badge
                  key={type}
                  variant="outline"
                  className={cn(
                    "text-[10px] cursor-pointer transition-colors",
                    search === type ? "ring-1 ring-white/30" : "",
                    isAttack
                      ? "border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20"
                      : "border-emerald-500/30 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20"
                  )}
                  onClick={() => {
                    setSearch(search === type ? "" : type);
                    setPage(0);
                  }}
                >
                  {type} ({count})
                </Badge>
              );
            })}
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="max-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground w-10">
                  #
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Horodatage
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Type
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Classification
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  Confiance
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Protocole
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  Durée
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  Rate
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  Header
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  Tot Size
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  IAT
                </TableHead>
                <TableHead className="text-[10px] uppercase tracking-wider text-muted-foreground text-right">
                  SYN
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="text-center py-8">
                    <p className="text-sm text-muted-foreground">Aucun résultat</p>
                  </TableCell>
                </TableRow>
              ) : (
                pageItems.map((pred, idx) => (
                  <TableRow
                    key={`${pred.timestamp}-${idx}`}
                    className={cn(
                      "text-xs",
                      pred.is_attack ? "bg-red-950/10 hover:bg-red-950/20" : "hover:bg-muted/50"
                    )}
                  >
                    <TableCell className="text-muted-foreground py-2">
                      {page * ITEMS_PER_PAGE + idx + 1}
                    </TableCell>
                    <TableCell className="text-muted-foreground py-2">
                      {new Date(pred.timestamp).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="py-2">
                      <div className="flex items-center gap-2">
                        {pred.is_attack ? (
                          <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
                        ) : (
                          <Shield className="h-3.5 w-3.5 text-emerald-500/60" />
                        )}
                        <span className={pred.is_attack ? "text-red-400" : "text-emerald-400"}>
                          {pred.prediction}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          pred.is_attack
                            ? "border-red-500/30 text-red-400 bg-red-500/10"
                            : "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                        )}
                      >
                        {pred.is_attack ? "ATTAQUE" : "LÉGITIME"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right py-2">
                      <span
                        className={cn(
                          pred.confidence > 0.9
                            ? "text-emerald-400"
                            : pred.confidence > 0.7
                            ? "text-amber-400"
                            : "text-red-400"
                        )}
                      >
                        {(pred.confidence * 100).toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="py-2 text-muted-foreground">
                      {getPredictionProtocol(pred)}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["flow_duration", "Duration"]), {
                        decimals: 0,
                        suffix: " ms",
                      })}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["Rate", "Srate", "Drate"]), { decimals: 1 })}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["Header_Length", "Header Length"]), {
                        decimals: 0,
                      })}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["Tot size", "Tot_sum", "Tot sum"]), {
                        decimals: 0,
                      })}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["IAT"]), { decimals: 3 })}
                    </TableCell>
                    <TableCell className="text-right py-2 text-muted-foreground">
                      {formatOptionalNumber(getPredictionNumber(pred, ["syn_count", "syn_flag_number"]), {
                        decimals: 0,
                      })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-2 border-t border-border">
            <p className="text-[10px] text-muted-foreground">
              {filtered.length} résultat{filtered.length !== 1 ? "s" : ""} — Page {page + 1}/{totalPages}
            </p>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="h-7 w-7 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="h-7 w-7 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
