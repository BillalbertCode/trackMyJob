"use client";

import { useState } from "react";
import { 
  ApplicationResponseDto, 
  UpdateApplication, 
  StatusType, 
  SubStatusType 
} from "@trackmyjob/common/browser";
import { StatusSelector } from "../../components/status-selector";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { 
  ExternalLink, 
  Calendar, 
  History, 
  Star, 
  BriefcaseBusiness,
  ChevronsUpDown
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface ApplicationSidebarProps {
  application: ApplicationResponseDto;
  onUpdate: (data: Partial<UpdateApplication>) => void;
}

export function ApplicationSidebar({
  application,
  onUpdate,
}: ApplicationSidebarProps) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Score is 0-100 in DB, but we show 1-10 to the user
  const displayScore = Math.round((application.userScore || 0) / 10);

  const handleScoreChange = (vals: number[]) => {
    onUpdate({ userScore: vals[0] * 10 });
  };

  return (
    <div className="h-full border-l bg-background p-6 space-y-10 overflow-y-auto">
      {/* Quick Action */}
      {application.jobUrl && (
        <Button 
          variant="outline" 
          className="w-full gap-2 border-border hover:bg-muted" 
          asChild
        >
          <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
            Ver Oferta Original
          </a>
        </Button>
      )}

      {/* Activity Status */}
      <section className="space-y-2 px-1">
        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          Última Actividad
        </label>
        <p className="text-xs font-semibold text-foreground">
          {format(new Date(application.lastActivity), "d 'de' MMMM, yyyy", { locale: es })}
        </p>
      </section>

      {/* States Section (Row layout) */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <BriefcaseBusiness className="h-3 w-3" />
          Proceso Actual
        </h3>
        
        <div className="flex items-center gap-2">
          <div className="flex-1 space-y-1.5">
            <label className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground/60">Estado</label>
            <StatusSelector
              id={application.id}
              currentStatus={application.status as StatusType}
              type="status"
              onUpdateSuccess={(id, data) => onUpdate(data)}
              externalSync={true}
            />
          </div>

          <div className="flex-1 space-y-1.5">
            <label className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground/60">Sub-estado</label>
            <StatusSelector
              id={application.id}
              currentSubStatus={application.subStatus as SubStatusType}
              type="subStatus"
              onUpdateSuccess={(id, data) => onUpdate(data)}
              externalSync={true}
            />
          </div>
        </div>
      </section>

      {/* Metrics Section (Slider) */}
      <section className="space-y-6 bg-muted/30 p-5 rounded-xl">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Star className="h-3 w-3" />
              Interés
            </label>
            <span className="text-sm font-bold text-primary bg-background px-2 py-0.5 rounded border border-border shadow-sm">
              {displayScore} / 10
            </span>
          </div>
          
          <Slider
            defaultValue={[displayScore]}
            max={10}
            step={1}
            onValueChange={handleScoreChange}
            className="py-2"
          />
        </div>
      </section>

      {/* Audit Timeline Section (Collapsible) */}
      <Collapsible
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <History className="h-3 w-3" />
            Historial
          </h3>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[9px] font-mono opacity-60">
              {application.auditLogs?.length || 0}
            </Badge>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <ChevronsUpDown className="h-3 w-3" />
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-0 before:w-px before:bg-border/60">
          {application.auditLogs?.slice().reverse().map((log) => (
            <div key={log.id} className="relative pl-7 space-y-2">
              <div className="absolute left-0 top-1.5 h-6 w-6 rounded-full bg-background border border-border flex items-center justify-center z-10">
                <div className="h-1 w-1 rounded-full bg-primary/40" />
              </div>
              
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground capitalize">
                    {log.toStatus.toLowerCase().replace(/_/g, " ")}
                  </span>
                  {log.toSubStatus && (
                    <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1 before:content-['·']">
                      {log.toSubStatus.toLowerCase().replace(/_/g, " ")}
                    </span>
                  )}
                </div>
                <span className="text-[9px] font-medium text-muted-foreground/70 uppercase tracking-tighter">
                  {format(new Date(log.createdAt), "d MMM, HH:mm", { locale: es })}
                </span>
              </div>
              
              {log.notes && (
                <div className="bg-muted/40 p-3 rounded-lg border-l-2 border-primary/20 text-[11px] text-muted-foreground leading-relaxed">
                  {log.notes}
                </div>
              )}
            </div>
          ))}
          
          {(!application.auditLogs || application.auditLogs.length === 0) && (
            <p className="pl-7 text-[10px] text-muted-foreground italic opacity-60">Sin actividad registrada.</p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
