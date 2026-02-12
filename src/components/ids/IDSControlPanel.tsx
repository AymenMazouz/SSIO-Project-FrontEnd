import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Square, RotateCcw, Wifi, WifiOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface IDSControlPanelProps {
  isRunning: boolean;
  isConnected: boolean;
  modelLoaded: boolean;
  generatorLoaded: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  loading: boolean;
}

export function IDSControlPanel({
  isRunning,
  isConnected,
  modelLoaded,
  generatorLoaded,
  onStart,
  onStop,
  onReset,
  loading,
}: IDSControlPanelProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left: Status indicators */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-emerald-400" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-400" />
              )}
              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                Stream
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-2",
                  isConnected
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
                    : "bg-red-500/20 text-red-400 border-red-500/20"
                )}
              >
                {isConnected ? "CONNECTÉ" : "DÉCONNECTÉ"}
              </Badge>
            </div>

            <div className="h-4 w-px bg-border" />

            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  modelLoaded ? "bg-emerald-500" : "bg-red-500"
                )}
              />
              <span className="text-xs text-muted-foreground">Modèle</span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  generatorLoaded ? "bg-emerald-500" : "bg-red-500"
                )}
              />
              <span className="text-xs text-muted-foreground">Générateur</span>
            </div>

            <div className="h-4 w-px bg-border" />

            {/* Engine status */}
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  isRunning ? "bg-emerald-500 animate-pulse" : "bg-slate-600"
                )}
              />
              <span className="text-xs uppercase tracking-wider font-semibold">
                {isRunning ? (
                  <span className="text-emerald-400">DÉTECTION ACTIVE</span>
                ) : (
                  <span className="text-muted-foreground">EN ATTENTE</span>
                )}
              </span>
            </div>
          </div>

          {/* Right: Action buttons */}
          <div className="flex items-center gap-2">
            {!isRunning ? (
              <Button
                onClick={onStart}
                disabled={loading}
                size="sm"
                className="text-xs gap-1.5"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Démarrer
              </Button>
            ) : (
              <Button
                onClick={onStop}
                disabled={loading}
                size="sm"
                variant="destructive"
                className="text-xs gap-1.5"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Square className="h-3.5 w-3.5" />
                )}
                Arrêter
              </Button>
            )}
            <Button
              onClick={onReset}
              disabled={loading || isRunning}
              size="sm"
              variant="outline"
              className="text-xs gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Réinitialiser
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
