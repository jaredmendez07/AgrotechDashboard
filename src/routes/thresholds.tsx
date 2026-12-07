import { PageHeader } from "@/components/app-shell"
import { StatusLabel } from "@/components/status"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { THRESHOLDS } from "@/data/seed"
import { CircleAlert, OctagonAlert } from "lucide-react"

export function ThresholdsPage() {
  return (
    <>
      <PageHeader
        title="Umbrales de alerta"
        description="Los límites que convierten una lectura en alerta. Son valores de demostración: el equipo agronómico debe validarlos por cultivo antes de operar."
      />
      <div className="flex flex-col gap-5 px-4 pt-3 pb-10 md:px-8">
        <section className="overflow-hidden panel">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Variable</TableHead>
                  <TableHead>
                    <StatusLabel tone="warning" icon={CircleAlert}>
                      Advertencia
                    </StatusLabel>
                  </TableHead>
                  <TableHead>
                    <StatusLabel tone="critical" icon={OctagonAlert}>
                      Crítica
                    </StatusLabel>
                  </TableHead>
                  <TableHead className="pr-5">Por qué este límite</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {THRESHOLDS.map((t) => (
                  <TableRow key={t.metric} className="align-top">
                    <TableCell className="pl-5">
                      <p className="font-medium">{t.metric}</p>
                      <p className="text-[13px] text-muted-foreground">{t.unit}</p>
                    </TableCell>
                    <TableCell className="whitespace-normal">{t.warning}</TableCell>
                    <TableCell className="whitespace-normal">{t.critical}</TableCell>
                    <TableCell className="max-w-[28rem] pr-5 whitespace-normal text-muted-foreground">{t.basis}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
        <p className="max-w-2xl text-[14px] text-muted-foreground">
          Las alertas solo avisan. El sistema no abre válvulas ni enciende bombas: cada decisión de riego la toma el personal de
          campo.
        </p>
      </div>
    </>
  )
}
