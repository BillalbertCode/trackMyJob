"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ApplicationResponseDto, 
  UpdateApplication 
} from "@trackmyjob/common/browser";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast, { Toaster } from "react-hot-toast";
import { ApplicationDetail } from "./components/application-detail";
import { ApplicationSidebar } from "./components/application-sidebar";

export default function SingleApplicationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [application, setApplication] = useState<ApplicationResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchApplication = useCallback(async () => {
    setIsLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications/${id}`);
      if (!response.ok) throw new Error("Application not found");
      const data: ApplicationResponseDto = await response.json();
      setApplication(data);
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar la aplicación");
      router.push("/applications");
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleUpdate = async (updatedData: Partial<UpdateApplication>) => {
    setIsSaving(true);
    // Optimistic UI update
    setApplication((prev) => (prev ? { ...prev, ...updatedData } : null));

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      if (!response.ok) throw new Error("Failed to update");
      
      // If the update includes status/substatus, it might create a log, 
      // we might want to refetch or just trust the local state for text fields
      if (updatedData.status || updatedData.subStatus) {
        // Refetch to get new audit logs
        const freshData = await response.json();
        setApplication(freshData);
        toast.success("Cambios guardados");
      }
      
    } catch (error) {
      console.error(error);
      toast.error("Error al guardar los cambios");
      fetchApplication(); // Revert on error
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!application) return null;

  return (
    <div className="flex h-screen flex-col bg-background">
      <Toaster position="top-right" />
      
      {/* Top Bar */}
      <header className="flex h-14 items-center gap-4 border-b px-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.push("/applications")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Postulaciones</span>
          <span>/</span>
          <span className="font-medium text-foreground truncate max-w-50">
            {application.companyName} - {application.positionName}
          </span>
        </div>
        {isSaving && (
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
            <Loader2 className="h-3 w-3 animate-spin" />
            Guardando...
          </div>
        )}
      </header>

      <main className="flex-1 overflow-hidden">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize={75} minSize={50}>
            <ApplicationDetail 
              application={application} 
              onUpdate={handleUpdate} 
              key={application.id}
            />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          <ResizablePanel defaultSize={25} minSize={300} maxSize={1000}>
            <ApplicationSidebar 
              application={application} 
              onUpdate={handleUpdate} 
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
