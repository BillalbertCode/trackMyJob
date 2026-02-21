"use client";

import { useState, useEffect, useRef } from "react";
import { ApplicationResponseDto, UpdateApplication } from "@trackmyjob/common/browser";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { Pencil, FileText, Layout, Info, Banknote, MapPin, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
  
  // Local state for auto-save text fields
  const [localNotes, setLocalNotes] = useState(application.notes || "");
  const [localAbout, setLocalAbout] = useState(application.aboutJob || "");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalNotes(application.notes || "");
    setLocalAbout(application.aboutJob || "");
  }, [application.id]);

  const handleAutoSave = (field: "notes" | "aboutJob", value: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      onUpdate({ [field]: value });
    }, 1000);
  };

  return (
    <ScrollArea className="h-full bg-background">
      <div className="mx-auto max-w-4xl p-10 space-y-12">
        {/* Header Section */}
        <section className="space-y-6">
          <div className="group relative">
            {editingTitle ? (
              <Input 
                autoFocus
                className="text-5xl font-extrabold h-auto py-2 border-none shadow-none focus-visible:ring-0 px-0"
                value={application.companyName}
                onBlur={() => setEditingTitle(false)}
                onChange={(e) => onUpdate({ companyName: e.target.value })}
              />
            ) : (
              <h1 
                className="text-5xl font-extrabold tracking-tight cursor-pointer hover:text-primary transition-colors flex items-center gap-4"
                onClick={() => setEditingTitle(true)}
              >
                {application.companyName}
                <Pencil className="h-6 w-6 opacity-0 group-hover:opacity-40 transition-opacity" />
              </h1>
            )}
          </div>

          <div className="group relative">
            {editingPosition ? (
              <Input 
                autoFocus
                className="text-2xl text-muted-foreground h-auto py-1 border-none shadow-none focus-visible:ring-0 px-0"
                value={application.positionName}
                onBlur={() => setEditingPosition(false)}
                onChange={(e) => onUpdate({ positionName: e.target.value })}
              />
            ) : (
              <p 
                className="text-2xl text-muted-foreground cursor-pointer hover:text-foreground transition-colors flex items-center gap-3"
                onClick={() => setEditingPosition(true)}
              >
                {application.positionName}
                <Pencil className="h-4 w-4 opacity-0 group-hover:opacity-40 transition-opacity" />
              </p>
            )}
          </div>
        </section>

        {/* Quick Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <DetailItem 
            icon={<MapPin className="h-4 w-4" />} 
            label="Ubicación" 
            value={application.location || "N/A"} 
            onUpdate={(v) => onUpdate({ location: v })}
          />
          <DetailItem 
            icon={<Banknote className="h-4 w-4" />} 
            label="Salario" 
            value={application.salaryRange || "N/A"} 
            onUpdate={(v) => onUpdate({ salaryRange: v })}
          />
          <DetailItem 
            icon={<Briefcase className="h-4 w-4" />} 
            label="Contrato" 
            value={application.typeContract || "N/A"} 
            onUpdate={(v) => onUpdate({ typeContract: v })}
          />
          <DetailItem 
            icon={<Layout className="h-4 w-4" />} 
            label="Plataforma de Postulación" 
            value={application.postulationPlatform || "N/A"} 
            onUpdate={(v) => onUpdate({ postulationPlatform: v })}
          />
          <DetailItem 
            icon={<Info className="h-4 w-4" />} 
            label="Donde se encontró" 
            value={application.platformFound || "N/A"} 
            onUpdate={(v) => onUpdate({ platformFound: v })}
          />
        </div>

        <Separator />

        {/* Notes Section - Markdown */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 font-bold text-xl">
            <FileText className="h-5 w-5 text-primary" />
            <h2>Notas Personales</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Editor Markdown</label>
              <Textarea 
                className="min-h-[300px] font-mono text-sm border-slate-200 focus-visible:ring-primary/20 bg-muted/5 p-4 resize-none"
                placeholder="Escribe tus notas aquí (soporta Markdown)..."
                value={localNotes}
                onChange={(e) => {
                  setLocalNotes(e.target.value);
                  handleAutoSave("notes", e.target.value);
                }}
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Vista Previa</label>
              <div className="min-h-[300px] prose prose-slate prose-sm max-w-none border rounded-md p-6 bg-slate-50/30 overflow-auto">
                <ReactMarkdown>
                  {localNotes || "*Sin notas aún*"}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </section>

        {/* About Job Section */}
        <section className="space-y-6 pb-20">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Info className="h-5 w-5 text-primary" />
            <h2>Sobre la vacante</h2>
          </div>
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b py-3">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                Descripción Completa
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex flex-col lg:flex-row h-[500px]">
              <div className="flex-1 p-4 border-r overflow-hidden flex flex-col">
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

function DetailItem({ 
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
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      </div>
      <div 
        className="group relative cursor-pointer"
        onClick={() => setEditing(true)}
      >
        {editing ? (
          <Input 
            autoFocus
            className="h-8 text-sm font-medium border-none shadow-none p-0 focus-visible:ring-0"
            value={value}
            onBlur={() => setEditing(false)}
            onChange={(e) => onUpdate(e.target.value)}
          />
        ) : (
          <div className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors h-8">
            {value}
            <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-40" />
          </div>
        )}
      </div>
    </div>
  );
}
