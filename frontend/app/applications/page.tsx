"use client"
import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ApplicationsTable } from "./components/applications-table";
import { ApplicationsFilters } from "./components/applications-filters";
import { PaginatedResponse, ApplicationResponseDto, UpdateApplication } from "@trackmyjob/common/browser";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApplicationFormDialog } from "./components/createApplication";
import toast, { Toaster } from "react-hot-toast";

function ApplicationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [data, setData] = useState<ApplicationResponseDto[]>([]);
  const [meta, setMeta] = useState<PaginatedResponse<ApplicationResponseDto>["meta"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const subStatus = searchParams.get("subStatus") || "";

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", "10");
      params.append("order", "desc");
      if (search) params.append("search", search);
      if (status) params.append("status", status);
      if (subStatus) params.append("subStatus", subStatus);

      const response = await fetch(`${baseUrl}/applications?${params.toString()}`);
      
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
  }, [page, search, status, subStatus]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`?${params.toString()}`);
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
        fetchData();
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
            onClick={() => fetchData()}
            disabled={isLoading}
            title="Refrescar datos"
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <ApplicationFormDialog />
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-sm border-border">
          <CardHeader className="space-y-4">
            <div className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-2xl font-bold text-foreground">Postulaciones</CardTitle>
                <CardDescription>
                  Resumen rápido de tu actividad reciente.
                </CardDescription>
              </div>
            </div>  
            <ApplicationsFilters />
          </CardHeader>
          <CardContent className="pt-2">
            {isLoading && data.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary/60" />
                <p className="text-lg font-medium text-muted-foreground">Obteniendo tus postulaciones...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="bg-destructive/10 text-destructive p-6 rounded-full">
                  <span className="text-4xl">⚠️</span>
                </div>
                <div className="max-w-md">
                  <p className="text-lg font-semibold text-foreground">{error}</p>
                  <Button variant="link" onClick={() => fetchData()}>Reintentar</Button>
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
              <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 border-2 border-dashed border-border rounded-lg bg-muted/50">
                <p className="text-xl font-medium text-muted-foreground">No tienes postulaciones registradas aún.</p>
                <ApplicationFormDialog />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <ApplicationsContent />
    </Suspense>
  );
}
