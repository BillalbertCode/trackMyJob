"use client";

import { useEffect, useState, useCallback } from "react";
import { ApplicationsTable } from "./components/applications-table";
import { PaginatedResponse, ApplicationResponseDto, UpdateApplication } from "@trackmyjob/common/browser";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApplicationFormDialog } from "./components/createApplication";
import toast, { Toaster } from "react-hot-toast";

export default function ApplicationsPage() {
  const [data, setData] = useState<ApplicationResponseDto[]>([]);
  const [meta, setMeta] = useState<PaginatedResponse<ApplicationResponseDto>["meta"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async (currentPage: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications?page=${currentPage}&limit=10&order=desc`);
      
      if (!response.ok) {
        throw new Error(`Error fetching data: ${response.statusText}`);
      }
      
      const result: PaginatedResponse<ApplicationResponseDto> = await response.json();
      setData(result.data);
      setMeta(result.meta);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar las aplicaciones. Por favor, intenta de nuevo.");
      toast.error("Error al cargar los datos");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(page);
  }, [fetchData, page]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleUpdateSuccess = (id: string, updatedData: Partial<UpdateApplication>) => {
    setData((prev) => 
      prev.map((app) => 
        app.id === id ? { ...app, ...updatedData } : app
      ) as ApplicationResponseDto[]
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta postulación?")) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${baseUrl}/applications/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Postulación eliminada");
        fetchData(page);
      } else {
        toast.error("Error al eliminar la postulación");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error de conexión");
    }
  };

  return (
    <div className="container mx-auto py-10 px-4 space-y-8 max-w-7xl">
      <Toaster position="top-right" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">Dashboard</h1>
          <p className="text-xl text-muted-foreground">
            Gestiona tus procesos de selección de manera eficiente.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => fetchData(page)}
            disabled={isLoading}
            title="Refrescar datos"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <ApplicationFormDialog />
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle className="text-2xl font-bold text-slate-800">Últimas Postulaciones</CardTitle>
              <CardDescription>
                Resumen rápido de tu actividad reciente.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading && data.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary/60" />
                <p className="text-lg font-medium text-muted-foreground">Obteniendo tus postulaciones...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="bg-red-50 text-red-600 p-6 rounded-full">
                  <span className="text-4xl">⚠️</span>
                </div>
                <div className="max-w-md">
                  <p className="text-lg font-semibold text-slate-900">{error}</p>
                  <Button variant="link" onClick={() => fetchData(page)}>Reintentar</Button>
                </div>
              </div>
            ) : meta ? (
              <ApplicationsTable
                data={data}
                meta={meta}
                onPageChange={handlePageChange}
                onDelete={handleDelete}
                onUpdateSuccess={handleUpdateSuccess}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 border-2 border-dashed rounded-lg bg-slate-50/50">
                <p className="text-xl font-medium text-slate-500">No tienes postulaciones registradas aún.</p>
                <ApplicationFormDialog />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
