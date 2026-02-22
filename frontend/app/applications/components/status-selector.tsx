"use client";

import { useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  StatusType, 
  SubStatusType, 
  UpdateApplication 
} from "@trackmyjob/common/browser";
import { CircleFadingPlus, Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface StatusSelectorProps {
  id: string;
  currentStatus?: StatusType;
  currentSubStatus?: SubStatusType;
  type: "status" | "subStatus";
  onUpdateSuccess: (id: string, updatedData: Partial<UpdateApplication>) => void;
  externalSync?: boolean;
}

export function StatusSelector({
  id,
  currentStatus,
  currentSubStatus,
  type,
  onUpdateSuccess,
  externalSync = false,
}: StatusSelectorProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  
  const currentValue = type === "status" ? currentStatus : currentSubStatus;
  const [pendingValue, setPendingValue] = useState<string | null>(currentValue || null);

  const options = type === "status" 
    ? Object.values(StatusType) 
    : Object.values(SubStatusType);

  const handleUpdate = useCallback(async (value: string, auditNotes?: string) => {
    if (!value) return;

    const updatePayload: Partial<UpdateApplication> = {
      [type]: value,
      ...(auditNotes?.trim() ? { auditLogNotes: auditNotes } : {}),
    };

    if (externalSync) {
      // If parent handles the API call
      onUpdateSuccess(id, updatePayload);
      setShowNotes(false);
      setNotes("");
      return;
    }

    setIsUpdating(true);
    // Optimistic Update for internal use (like the main table)
    onUpdateSuccess(id, updatePayload);
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload),
      });

      if (!response.ok) throw new Error("Failed to update");
      
      toast.success(`${type === "status" ? "Estado" : "Sub-estado"} actualizado`);
      setShowNotes(false);
      setNotes("");
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar. Revirtiendo...");
    } finally {
      setIsUpdating(false);
    }
  }, [id, type, onUpdateSuccess, externalSync]);

  const displayValue = currentValue?.toLowerCase().replace(/_/g, " ") || `Select ${type}`;

  return (
    <div className="flex items-center gap-1">
      <Popover open={showNotes} onOpenChange={(open) => {
        setShowNotes(open);
        if (open) setPendingValue(currentValue || null);
      }}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            disabled={isUpdating}
            className="h-8 gap-2 text-xs capitalize border-border hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {isUpdating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CircleFadingPlus className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="font-medium">{displayValue}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4 shadow-md border-border" align="start">
          <div className="space-y-4">
            <div className="space-y-1">
              <h4 className="font-semibold leading-none text-sm">Actualizar {type === "status" ? "Estado" : "Sub-estado"}</h4>
              <p className="text-xs text-muted-foreground">Cambia el estado y añade una nota para el historial.</p>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Nuevo Valor</label>
              <Select
                value={pendingValue || ""}
                onValueChange={setPendingValue}
              >
                <SelectTrigger className="h-9 text-xs capitalize bg-muted/30">
                  <SelectValue placeholder="Selecciona una opción" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={opt} value={opt} className="text-xs capitalize">
                      {opt.toLowerCase().replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Nota de Auditoría</label>
              <Textarea
                placeholder="Ej: CV enviado por el portal de la empresa..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="text-xs h-24 resize-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                variant="ghost"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setShowNotes(false)}
              >
                Cancelar
              </Button>
              <Button 
                size="sm" 
                className="flex-1 text-xs gap-2" 
                disabled={isUpdating || !pendingValue || (pendingValue === currentValue && !notes.trim())}
                onClick={() => handleUpdate(pendingValue!, notes)}
              >
                {isUpdating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                Guardar
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
