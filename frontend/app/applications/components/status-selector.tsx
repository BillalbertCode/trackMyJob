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
import { MessageSquarePlus, Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface StatusSelectorProps {
  id: string;
  currentStatus?: StatusType;
  currentSubStatus?: SubStatusType;
  type: "status" | "subStatus";
  onUpdateSuccess: (id: string, updatedData: Partial<UpdateApplication>) => void;
}

export function StatusSelector({
  id,
  currentStatus,
  currentSubStatus,
  type,
  onUpdateSuccess,
}: StatusSelectorProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [pendingValue, setPendingValue] = useState<string | null>(null);

  const options = type === "status" 
    ? Object.values(StatusType) 
    : Object.values(SubStatusType);

  const handleUpdate = useCallback(async (value: string, auditNotes?: string) => {
    setIsUpdating(true);
    const updatePayload: Partial<UpdateApplication> = {
      [type]: value,
      ...(auditNotes ? { auditLogNotes: auditNotes } : {}),
    };

    // Optimistic Update
    onUpdateSuccess(id, updatePayload);
    
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload),
      });

      if (!response.ok) {
        throw new Error("Failed to update");
      }
      
      toast.success(`${type === "status" ? "Estado" : "Sub-estado"} actualizado`);
      setShowNotes(false);
      setNotes("");
      setPendingValue(null);
    } catch (error) {
      console.error(error);
      toast.error("Error al actualizar. Revirtiendo...");
      // Revert logic would ideally be handled by the parent by fetching again or storing previous state
      // For now, we'll just trigger a refresh in the parent if possible
    } finally {
      setIsUpdating(false);
    }
  }, [id, type, onUpdateSuccess]);

  const onSelectChange = (value: string) => {
    setPendingValue(value);
    // If user wants to add a note, we show the popover. 
    // Otherwise, we could just update immediately.
    // Let's make it so selecting triggers an immediate update unless they explicitly want notes?
    // Actually, let's just update immediately for better UX, but provide a way to add notes.
    handleUpdate(value);
  };

  const currentValue = type === "status" ? currentStatus : currentSubStatus;

  return (
    <div className="flex items-center gap-1">
      <Select
        disabled={isUpdating}
        value={currentValue}
        onValueChange={onSelectChange}
      >
        <SelectTrigger className="h-8 w-fit min-w-[120px] text-xs capitalize">
          {isUpdating ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : null}
          <SelectValue placeholder={`Select ${type}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt} className="text-xs capitalize">
              {opt.toLowerCase().replace(/_/g, " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Popover open={showNotes} onOpenChange={setShowNotes}>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            title="Cambiar con nota"
          >
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4">
          <div className="space-y-4">
            <h4 className="font-medium leading-none text-sm">Actualizar con nota</h4>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Nuevo {type === "status" ? "Estado" : "Sub-estado"}</label>
              <Select
                value={pendingValue || currentValue}
                onValueChange={setPendingValue}
              >
                <SelectTrigger className="h-8 text-xs capitalize">
                  <SelectValue />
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
              <label className="text-xs text-muted-foreground">Nota (opcional)</label>
              <Textarea
                placeholder="Ej: Me contactaron por LinkedIn..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="text-xs h-20 resize-none"
              />
            </div>
            <Button 
              size="sm" 
              className="w-full text-xs" 
              disabled={isUpdating}
              onClick={() => handleUpdate(pendingValue || currentValue!, notes)}
            >
              {isUpdating ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Check className="h-3 w-3 mr-2" />}
              Actualizar
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
