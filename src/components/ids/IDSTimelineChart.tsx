import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IDSPrediction } from "@/api/services/idsService";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface IDSTimelineChartProps {
  predictions: IDSPrediction[];
}

interface TimelineBucket {
  time: string;
  attacks: number;
  benign: number;
  total: number;
}

export function IDSTimelineChart({ predictions }: IDSTimelineChartProps) {
  const data = useMemo(() => {
    if (predictions.length === 0) return [];

    // Group predictions by 10-second buckets
    const buckets = new Map<string, TimelineBucket>();
    const sorted = [...predictions].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    for (const pred of sorted) {
      const d = new Date(pred.timestamp);
      // Round to nearest 10 seconds
      d.setSeconds(Math.floor(d.getSeconds() / 10) * 10, 0);
      const key = d.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      const existing = buckets.get(key) || { time: key, attacks: 0, benign: 0, total: 0 };
      if (pred.is_attack) {
        existing.attacks++;
      } else {
        existing.benign++;
      }
      existing.total++;
      buckets.set(key, existing);
    }

    return Array.from(buckets.values());
  }, [predictions]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timeline des événements</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
            En attente de données...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="attackGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="benignGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="time"
                className="text-muted-foreground"
                tick={{ fontSize: 10 }}
              />
              <YAxis
                className="text-muted-foreground"
                tick={{ fontSize: 10 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend
                formatter={(value: string) =>
                  value === "attacks" ? "Attaques" : "Trafic légitime"
                }
              />
              <Area
                type="monotone"
                dataKey="attacks"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#attackGrad)"
                dot={false}
                animationDuration={300}
              />
              <Area
                type="monotone"
                dataKey="benign"
                stroke="#22c55e"
                strokeWidth={2}
                fill="url(#benignGrad)"
                dot={false}
                animationDuration={300}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
