"use client";

import { 
  ApplicationResponseDto, 
  UpdateApplication, 
  StatusType, 
  SubStatusType 
} from "@trackmyjob/common/browser";
import { StatusSelector } from "../../components/status-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  ExternalLink, 
  Calendar, 
  Clock, 
  History, 
  Star, 
  Globe,
  BriefcaseBusiness
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

interface ApplicationSidebarProps {
  application: ApplicationResponseDto;
  onUpdate: (data: Partial<UpdateApplication>) => void;
}

export function ApplicationSidebar({
  application,
  onUpdate,
}: ApplicationSidebarProps) {
  return (
    <div className="h-full border-l bg-slate-50/40 p-6 space-y-8 overflow-y-auto">
      {/* Action Button */}
      {application.jobUrl && (
        <Button className="w-full gap-2 shadow-sm font-semibold" asChild>
          <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
            Ir a la Vacante Original
          </a>
        </Button>
      )}

      {/* Primary Status Controls */}
      <section className="space-y-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <BriefcaseBusiness className="h-3 w-3" />
            Estado de Selección
          </label>
          <StatusSelector
            id={application.id}
            currentStatus={application.status as StatusType}
            type="status"
            onUpdateSuccess={(id, data) => onUpdate(data)}
          />
        </div>

        <Separator />

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Clock className="h-3 w-3" />
            Sub-estado actual
          </label>
          <StatusSelector
            id={application.id}
            currentSubStatus={application.subStatus as SubStatusType}
            type="subStatus"
            onUpdateSuccess={(id, data) => onUpdate(data)}
          />
        </div>
      </section>

      {/* Secondary Meta Controls */}
      <section className="space-y-6">
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Star className="h-3 w-3" />
            Interés Personal (Score)
          </label>
          <div className="flex items-center gap-4">
            <Input 
              type="number"
              min="0"
              max="100"
              className="h-9 w-24 text-sm bg-white"
              value={application.userScore || 0}
              onChange={(e) => onUpdate({ userScore: parseInt(e.target.value) || 0 })}
            />
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: `${application.userScore || 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Calendar className="h-3 w-3" />
            Última Actividad
          </label>
          <div className="bg-white px-3 py-2 rounded-lg border text-sm font-medium flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            {format(new Date(application.lastActivity), "d 'de' MMMM, yyyy", { locale: es })}
          </div>
        </div>
      </section>

      {/* History / Audit Logs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <History className="h-3 w-3" />
            Historial de Cambios
          </h3>
          <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
            {application.auditLogs?.length || 0}
          </Badge>
        </div>

        <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-0 before:w-px before:bg-slate-200">
          {application.auditLogs?.slice().reverse().map((log) => (
            <div key={log.id} className="relative pl-7 space-y-1.5">
              <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-white border flex items-center justify-center shadow-sm z-10">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold capitalize text-slate-800">
                  {log.toStatus.toLowerCase().replace(/_/g, " ")}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {format(new Date(log.createdAt), "d MMM, HH:mm", { locale: es })}
                </span>
              </div>
              {log.notes && (
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-[11px] italic text-slate-600 shadow-sm leading-relaxed">
                  "{log.notes}"
                </div>
              )}
            </div>
          ))}
          {(!application.auditLogs || application.auditLogs.length === 0) && (
            <p className="pl-7 text-[11px] text-muted-foreground italic pt-2">No hay registros de actividad aún.</p>
          )}
        </div>
      </section>
    </div>
  );
}
