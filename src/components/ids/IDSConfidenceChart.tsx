import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IDSPrediction } from "@/api/services/idsService";
import { cn } from "@/lib/utils";

interface IDSConfidenceChartProps {
  predictions: IDSPrediction[];
}

export function IDSConfidenceChart({ predictions }: IDSConfidenceChartProps) {
  const data = useMemo(() => {
    const last100 = predictions.slice(0, 100);
    const buckets = Array.from({ length: 10 }, (_, i) => ({
      label: `${i * 10}-${(i + 1) * 10}%`,
      attacks: 0,
      benign: 0,
    }));

    for (const pred of last100) {
      const idx = Math.min(Math.floor(pred.confidence * 10), 9);
      if (pred.is_attack) {
        buckets[idx].attacks++;
      } else {
        buckets[idx].benign++;
      }
    }

    return buckets;
  }, [predictions]);

  const maxVal = Math.max(...data.map((d) => d.attacks + d.benign), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribution de confiance</CardTitle>
      </CardHeader>
      <CardContent>
        {predictions.length === 0 ? (
          <div className="h-[120px] flex items-center justify-center text-muted-foreground text-sm">
            En attente de données...
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((bucket, i) => {
              const total = bucket.attacks + bucket.benign;
              const attackWidth = total > 0 ? (bucket.attacks / maxVal) * 100 : 0;
              const benignWidth = total > 0 ? (bucket.benign / maxVal) * 100 : 0;

              return (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground w-14 text-right">
                    {bucket.label}
                  </span>
                  <div className="flex-1 flex gap-0.5 h-4">
                    {attackWidth > 0 && (
                      <div
                        className="h-full rounded-sm bg-red-500/60 transition-all duration-500"
                        style={{ width: `${attackWidth}%` }}
                        title={`${bucket.attacks} attaques`}
                      />
                    )}
                    {benignWidth > 0 && (
                      <div
                        className="h-full rounded-sm bg-emerald-500/60 transition-all duration-500"
                        style={{ width: `${benignWidth}%` }}
                        title={`${bucket.benign} légitimes`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground w-8 text-right">
                    {total}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center gap-4 justify-end mt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-2 rounded-sm bg-red-500/60" />
                <span className="text-[10px] text-muted-foreground">Attaques</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-2 rounded-sm bg-emerald-500/60" />
                <span className="text-[10px] text-muted-foreground">Légitime</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
