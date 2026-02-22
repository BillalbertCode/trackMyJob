"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { ApplicationResponseDto, UpdateApplication } from "@trackmyjob/common/browser";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { 
  Pencil, 
  FileText, 
  Layout, 
  Info, 
  Banknote, 
  MapPin, 
  Briefcase,
  Check,
  CalendarDays,
  Send,
  History
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface ApplicationDetailProps {
  application: ApplicationResponseDto;
  onUpdate: (data: Partial<UpdateApplication>) => void;
}

export function ApplicationDetail({
  application,
  onUpdate,
}: ApplicationDetailProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingPosition, setEditingPosition] = useState(false);
  
  const [localNotes, setLocalNotes] = useState(application.notes || "");
  const [localAbout, setLocalAbout] = useState(application.aboutJob || "");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalNotes(application.notes || "");
    setLocalAbout(application.aboutJob || "");
  }, [application.id, application.notes, application.aboutJob]);

  const handleAutoSave = (field: "notes" | "aboutJob", value: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      onUpdate({ [field]: value });
    }, 1000);
  };

  const latestLog = useMemo(() => {
    if (!application.auditLogs || application.auditLogs.length === 0) return null;
    // Ordenamos por fecha para asegurar que tomamos el último real
    return [...application.auditLogs].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [application.auditLogs]);

  return (
    <ScrollArea className="h-full bg-background">
      <div className="mx-auto max-w-4xl p-10 space-y-8">
        {/* Compact Header Section */}
        <section className="space-y-6">
          <div className="flex flex-col gap-1">
            <div className="group relative w-fit">
              {editingTitle ? (
                <Input 
                  autoFocus
                  className="text-4xl font-extrabold h-auto py-1 border-none shadow-none focus-visible:ring-0 px-0"
                  value={application.companyName}
                  onBlur={() => setEditingTitle(false)}
                  onChange={(e) => onUpdate({ companyName: e.target.value })}
                />
              ) : (
                <h1 
                  className="text-4xl font-extrabold tracking-tight cursor-pointer hover:text-primary transition-colors flex items-center gap-3"
                  onClick={() => setEditingTitle(true)}
                >
                  {application.companyName}
                  <Pencil className="h-5 w-5 opacity-0 group-hover:opacity-30 transition-opacity" />
                </h1>
              )}
            </div>

            <div className="group relative w-fit">
              {editingPosition ? (
                <Input 
                  autoFocus
                  className="text-xl text-muted-foreground h-auto py-1 border-none shadow-none focus-visible:ring-0 px-0"
                  value={application.positionName}
                  onBlur={() => setEditingPosition(false)}
                  onChange={(e) => onUpdate({ positionName: e.target.value })}
                />
              ) : (
                <p 
                  className="text-xl text-muted-foreground cursor-pointer hover:text-foreground transition-colors flex items-center gap-2"
                  onClick={() => setEditingPosition(true)}
                >
                  {application.positionName}
                  <Pencil className="h-4 w-4 opacity-0 group-hover:opacity-30 transition-opacity" />
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {/* Row 1: Dates (Static Badges) */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="px-2.5 py-1 gap-2 bg-slate-100 text-slate-700 font-medium">
                <Send className="h-3.5 w-3.5" />
                Postulado el {format(new Date(application.postulatedAt), "d 'de' MMM", { locale: es })}
              </Badge>
              {application.offerDate && (
                <Badge variant="secondary" className="px-2.5 py-1 gap-2 bg-slate-100 text-slate-700 font-medium opacity-80">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Oferta: {format(new Date(application.offerDate), "d 'de' MMM", { locale: es })}
                </Badge>
              )}
            </div>

            <Separator className="opacity-40" />

            {/* Row 2: Tech Details */}
            <div className="flex flex-wrap items-center gap-2">
              <CompactDetailItem 
                icon={<MapPin className="h-3.5 w-3.5" />} 
                label="Ubicación" 
                value={application.location || "Sin ubicación"} 
                onUpdate={(v) => onUpdate({ location: v })}
              />
              <CompactDetailItem 
                icon={<Banknote className="h-3.5 w-3.5" />} 
                label="Salario" 
                value={application.salaryRange || "Sin salario"} 
                onUpdate={(v) => onUpdate({ salaryRange: v })}
              />
              <CompactDetailItem 
                icon={<Briefcase className="h-3.5 w-3.5" />} 
                label="Contrato" 
                value={application.typeContract || "Sin contrato"} 
                onUpdate={(v) => onUpdate({ typeContract: v })}
              />
              <CompactDetailItem 
                icon={<Layout className="h-3.5 w-3.5" />} 
                label="Vía Postulación" 
                value={application.postulationPlatform || "Sin plataforma"} 
                onUpdate={(v) => onUpdate({ postulationPlatform: v })}
              />
              <CompactDetailItem 
                icon={<Info className="h-3.5 w-3.5" />} 
                label="Plataforma origen" 
                value={application.platformFound || "Desconocido"} 
                onUpdate={(v) => onUpdate({ platformFound: v })}
              />
            </div>

            {/* Row 3: Latest Activity Shortcut (Fixed Logic) */}
            {latestLog && (
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground bg-muted/20 w-fit px-4 py-2 rounded-full border border-border/40 group hover:border-primary/20 transition-colors">
                 <History className="h-3.5 w-3.5 text-primary/60" />
                 <div className="flex items-center gap-1.5">
                    <span>Último cambio:</span>
                    <span className="font-bold text-foreground capitalize">{latestLog.toStatus.toLowerCase().replace(/_/g, " ")}</span>
                    <span className="opacity-60 italic">
                      ({formatDistanceToNow(new Date(latestLog.createdAt), { addSuffix: true, locale: es })})
                    </span>
                 </div>
                 {latestLog.notes && (
                   <>
                    <Separator orientation="vertical" className="h-3 mx-1" />
                    <span className="truncate max-w-[200px] italic">"{latestLog.notes}"</span>
                   </>
                 )}
              </div>
            )}
          </div>
        </section>

        <Separator className="opacity-60" />

        {/* Notes Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 font-bold text-lg">
            <FileText className="h-5 w-5 text-primary/80" />
            <h2>Notas Personales</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Textarea 
              className="min-h-[250px] font-mono text-sm border-slate-200 focus-visible:ring-primary/20 bg-muted/5 p-4 resize-none rounded-xl"
              placeholder="Escribe tus notas aquí (soporta Markdown)..."
              value={localNotes}
              onChange={(e) => {
                setLocalNotes(e.target.value);
                handleAutoSave("notes", e.target.value);
              }}
            />
            <div className="min-h-[250px] prose prose-slate prose-sm max-w-none border rounded-xl p-6 bg-slate-50/30 overflow-auto">
              <ReactMarkdown>
                {localNotes || "*Sin notas aún*"}
              </ReactMarkdown>
            </div>
          </div>
        </section>

        <Separator className="opacity-40" />

        {/* About Job Section */}
        <section className="space-y-4 pb-20">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Info className="h-5 w-5 text-primary/80" />
            <h2>Sobre la vacante</h2>
          </div>
          <Card className="border-slate-200 shadow-sm overflow-hidden rounded-xl">
            <CardHeader className="bg-slate-50 border-b py-2 px-4">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Descripción Completa
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex flex-col lg:flex-row h-[400px]">
              <div className="flex-1 p-4 border-r overflow-hidden flex flex-col bg-white">
                <Textarea 
                  className="flex-1 border-none focus-visible:ring-0 bg-transparent p-0 resize-none font-sans text-sm"
                  placeholder="Pega aquí la descripción del trabajo..."
                  value={localAbout}
                  onChange={(e) => {
                    setLocalAbout(e.target.value);
                    handleAutoSave("aboutJob", e.target.value);
                  }}
                />
              </div>
              <div className="flex-1 p-8 overflow-auto bg-slate-50/50 prose prose-slate prose-sm max-w-none">
                <ReactMarkdown>
                  {localAbout || "*Sin descripción registrada*"}
                </ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </ScrollArea>
  );
}

function CompactDetailItem({ 
  icon, 
  label, 
  value, 
  onUpdate 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  onUpdate: (v: string) => void;
}) {
  const [tempValue, setTempValue] = useState(value);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleSave = () => {
    onUpdate(tempValue);
    setOpen(false);
  };

  return (
    <Tooltip>
      <Popover open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Badge 
              variant="secondary" 
              className="px-2.5 py-1 gap-2 cursor-pointer hover:bg-slate-200 transition-colors bg-slate-100 text-slate-700 font-medium"
            >
              {icon}
              <span className="max-w-[150px] truncate">{value}</span>
            </Badge>
          </PopoverTrigger>
        </TooltipTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
            <div className="flex gap-2">
              <Input 
                className="h-8 text-xs" 
                value={tempValue} 
                onChange={(e) => setTempValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                autoFocus
              />
              <Button size="icon" className="h-8 w-8 shrink-0" onClick={handleSave}>
                <Check className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <TooltipContent side="bottom" className="text-[10px] font-bold uppercase tracking-widest">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
