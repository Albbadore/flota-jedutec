import { AlertTriangle, Shield, Wrench, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useProximosMantenimientos } from "@/hooks/useVehiculos";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function FlotaAlertas() {
  const { data: proximos = [] } = useProximosMantenimientos();

  if (proximos.length === 0) return null;

  return (
    <Card className="border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Avisos de Flota — Próximos 30 días
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {proximos.map((m: any) => {
            const isITV = m.tipo === "itv";
            const vehiculo = m.flota_general_vehiculos as any;
            const diasRestantes = Math.ceil(
              (new Date(m.proxima_fecha).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );

            return (
              <a
                key={m.id}
                href={`/flota/${m.vehiculo_id}`}
                className="flex items-center justify-between p-3 rounded-lg bg-background border border-border hover:border-primary/30 transition-all group"
              >
                <div className="flex items-center gap-3">
                  {isITV ? (
                    <Shield className="h-5 w-5 text-destructive" />
                  ) : (
                    <Wrench className="h-5 w-5 text-amber-500" />
                  )}
                  <div>
                    <p className="font-medium text-sm">
                      <span className="font-mono">{vehiculo?.matricula}</span>
                      {" — "}
                      {isITV ? "ITV" : m.tipo_revision || "Revisión"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(m.proxima_fecha), "dd 'de' MMMM yyyy", { locale: es })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={diasRestantes <= 7 ? "destructive" : "secondary"}>
                    {diasRestantes} días
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </a>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
