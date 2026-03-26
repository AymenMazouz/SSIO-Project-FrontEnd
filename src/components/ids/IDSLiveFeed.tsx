import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IDSPrediction } from "@/api/services/idsService";
import { cn } from "@/lib/utils";
import { Shield, ShieldAlert, Clock } from "lucide-react";
import {
  formatOptionalNumber,
  getPredictionNumber,
  getPredictionProtocol,
} from "@/utils/idsPrediction";

interface IDSLiveFeedProps {
  predictions: IDSPrediction[];
  maxItems?: number;
}

function getAttackBadgeClass(prediction: string, isAttack: boolean) {
  if (!isAttack) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  return "bg-red-500/10 text-red-400 border-red-500/20";
}

function formatTime(ts: string) {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return ts;
  }
}

export function IDSLiveFeed({ predictions, maxItems = 50 }: IDSLiveFeedProps) {
  const items = predictions.slice(0, maxItems);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Flux en direct
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {predictions.length} événements
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 min-h-0">
        <ScrollArea className="h-[400px]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Shield className="h-12 w-12 mb-3" />
              <p className="text-sm">En attente de données...</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((pred, idx) => (
                (() => {
                  const protocol = getPredictionProtocol(pred);
                  const flowDuration = getPredictionNumber(pred, ["flow_duration", "Duration"]);
                  const rate = getPredictionNumber(pred, ["Rate", "Srate", "Drate"]);

                  return (
                <div
                  key={`${pred.timestamp}-${idx}`}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 text-xs transition-colors",
                    pred.is_attack
                      ? "bg-red-950/10 hover:bg-red-950/20"
                      : "hover:bg-muted/50"
                  )}
                >
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {pred.is_attack ? (
                      <ShieldAlert className="h-4 w-4 text-red-400" />
                    ) : (
                      <Shield className="h-4 w-4 text-emerald-500/60" />
                    )}
                  </div>

                  {/* Timestamp */}
                  <div className="flex items-center gap-1 text-muted-foreground flex-shrink-0 w-20">
                    <Clock className="h-3 w-3" />
                    {formatTime(pred.timestamp)}
                  </div>

                  {/* Prediction label */}
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] px-2 py-0.5",
                      getAttackBadgeClass(pred.prediction, pred.is_attack)
                    )}
                  >
                    {pred.prediction}
                  </Badge>

                  <div className="hidden md:flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>Proto: {protocol}</span>
                    <span>Durée: {formatOptionalNumber(flowDuration, { decimals: 0, suffix: " ms" })}</span>
                    <span>Rate: {formatOptionalNumber(rate, { decimals: 1 })}</span>
                  </div>

                  {/* Confidence */}
                  <div className="ml-auto flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          pred.confidence > 0.9
                            ? "bg-emerald-500"
                            : pred.confidence > 0.7
                            ? "bg-amber-500"
                            : "bg-red-500"
                        )}
                        style={{ width: `${pred.confidence * 100}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "w-12 text-right",
                        pred.confidence > 0.9
                          ? "text-emerald-400"
                          : pred.confidence > 0.7
                          ? "text-amber-400"
                          : "text-red-400"
                      )}
                    >
                      {(pred.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                  );
                })()
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
