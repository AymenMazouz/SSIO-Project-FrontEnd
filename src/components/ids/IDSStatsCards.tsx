import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Activity,
  ShieldAlert,
  Percent,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

interface IDSStatsCardsProps {
  totalFlows: number;
  totalAttacks: number;
  attackRate: number;
  isRunning: boolean;
  realtimeAttacks: number;
  realtimeFlows: number;
}

export function IDSStatsCards({
  totalFlows,
  totalAttacks,
  attackRate,
  isRunning,
  realtimeAttacks,
  realtimeFlows,
}: IDSStatsCardsProps) {
  const attackPercent = (attackRate * 100).toFixed(1);
  const benignFlows = totalFlows - totalAttacks;

  const cards = [
    {
      label: "Flux total",
      value: totalFlows.toLocaleString(),
      icon: Activity,
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
      sub: `${realtimeFlows} en session`,
    },
    {
      label: "Attaques détectées",
      value: totalAttacks.toLocaleString(),
      icon: ShieldAlert,
      color: "text-red-400",
      bgColor: "bg-red-500/10",
      sub: `${realtimeAttacks} en session`,
    },
    {
      label: "Taux d'attaque",
      value: `${attackPercent}%`,
      icon: Percent,
      color:
        attackRate > 0.5
          ? "text-red-400"
          : attackRate > 0.2
          ? "text-amber-400"
          : "text-emerald-400",
      bgColor:
        attackRate > 0.5
          ? "bg-red-500/10"
          : attackRate > 0.2
          ? "bg-amber-500/10"
          : "bg-emerald-500/10",
      sub: attackRate > 0.5 ? "Critique" : attackRate > 0.2 ? "Élevé" : "Normal",
    },
    {
      label: "Trafic légitime",
      value: benignFlows.toLocaleString(),
      icon: benignFlows > totalAttacks ? TrendingUp : TrendingDown,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10",
      sub: totalFlows > 0 ? `${((benignFlows / totalFlows) * 100).toFixed(1)}% du total` : "0%",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className={cn(
            "transition-all duration-300",
            isRunning && "hover:scale-[1.02]"
          )}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  {card.label}
                </p>
                <p className={cn("text-3xl font-bold", card.color)}>
                  {card.value}
                </p>
                <p className="text-xs text-muted-foreground">{card.sub}</p>
              </div>
              <div className={cn("p-3 rounded-lg", card.bgColor)}>
                <card.icon className={cn("h-6 w-6", card.color)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
