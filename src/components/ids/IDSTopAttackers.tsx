import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IDSPrediction } from "@/api/services/idsService";
import { cn } from "@/lib/utils";

interface IDSTopAttackersProps {
  predictions: IDSPrediction[];
}

export function IDSTopAttackers({ predictions }: IDSTopAttackersProps) {
  const topAttacks = useMemo(() => {
    const counts = new Map<string, { count: number; avgConf: number; totalConf: number }>();

    for (const pred of predictions) {
      if (!pred.is_attack) continue;
      const existing = counts.get(pred.prediction) || { count: 0, avgConf: 0, totalConf: 0 };
      existing.count++;
      existing.totalConf += pred.confidence;
      existing.avgConf = existing.totalConf / existing.count;
      counts.set(pred.prediction, existing);
    }

    return Array.from(counts.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [predictions]);

  const maxCount = topAttacks.length > 0 ? topAttacks[0].count : 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top menaces</CardTitle>
      </CardHeader>
      <CardContent>
        {topAttacks.length === 0 ? (
          <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
            Aucune menace détectée
          </div>
        ) : (
          <div className="space-y-3">
            {topAttacks.map((attack, idx) => (
              <div key={attack.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold",
                        idx === 0
                          ? "bg-red-500/20 text-red-400"
                          : idx === 1
                          ? "bg-orange-500/20 text-orange-400"
                          : idx === 2
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {idx + 1}
                    </span>
                    <span
                      className={cn(
                        "text-sm font-medium",
                        idx === 0
                          ? "text-red-400"
                          : idx === 1
                          ? "text-orange-400"
                          : idx === 2
                          ? "text-amber-400"
                          : "text-muted-foreground"
                      )}
                    >
                      {attack.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      conf. {(attack.avgConf * 100).toFixed(0)}%
                    </span>
                    <span className="text-sm font-semibold text-red-400">
                      {attack.count}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      idx === 0
                        ? "bg-red-500"
                        : idx === 1
                        ? "bg-orange-500"
                        : idx === 2
                        ? "bg-amber-500"
                        : "bg-slate-600"
                    )}
                    style={{ width: `${(attack.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
