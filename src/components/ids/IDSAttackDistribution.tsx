import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IDSPrediction } from "@/api/services/idsService";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface IDSAttackDistributionProps {
  predictions: IDSPrediction[];
}

const COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#a855f7", // purple
  "#ec4899", // pink
  "#f43f5e", // rose
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#14b8a6", // teal
];

export function IDSAttackDistribution({ predictions }: IDSAttackDistributionProps) {
  const { pieData, barData } = useMemo(() => {
    const attackCounts = new Map<string, number>();

    for (const pred of predictions) {
      if (pred.is_attack) {
        attackCounts.set(pred.prediction, (attackCounts.get(pred.prediction) || 0) + 1);
      }
    }

    const sorted = Array.from(attackCounts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return { pieData: sorted, barData: sorted.slice(0, 8) };
  }, [predictions]);

  const attacks = predictions.filter((p) => p.is_attack);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Distribution des attaques</CardTitle>
          <span className="text-sm text-red-400">
            {attacks.length} attaque{attacks.length !== 1 ? "s" : ""}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        {pieData.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
            Aucune attaque détectée
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 h-full">
            {/* Pie Chart */}
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    stroke="none"
                    animationDuration={500}
                  >
                    {pieData.map((_entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--card-foreground))",
                    }}
                    itemStyle={{ color: "hsl(var(--card-foreground))" }}
                    labelStyle={{ color: "hsl(var(--card-foreground))" }}
                    formatter={(value: number, name: string) => [
                      `${value} (${((value / attacks.length) * 100).toFixed(1)}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart */}
            {barData.length > 0 && (
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={barData}
                    layout="vertical"
                    margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      className="text-muted-foreground"
                      tick={{ fontSize: 10 }}
                      allowDecimals={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={90}
                      className="text-muted-foreground"
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--card-foreground))",
                      }}
                      itemStyle={{ color: "hsl(var(--card-foreground))" }}
                      labelStyle={{ color: "hsl(var(--card-foreground))" }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={400}>
                      {barData.map((_entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
