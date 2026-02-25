"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusType, SubStatusType } from "@trackmyjob/common/browser";

export function ApplicationsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local state for search to handle debounce
  const [searchValue, setSearchValue] = useState(searchParams.get("search") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "all");
  const [subStatus, setSubStatus] = useState(searchParams.get("subStatus") || "all");

  // Update URL params
  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const newParams = new URLSearchParams(searchParams.toString());
      
      Object.entries(params).forEach(([name, value]) => {
        if (value === null || value === "all") {
          newParams.delete(name);
        } else {
          newParams.set(name, value);
        }
      });

      // Reset page when filtering
      newParams.delete("page");

      return newParams.toString();
    },
    [searchParams]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== (searchParams.get("search") || "")) {
        router.push(`${pathname}?${createQueryString({ search: searchValue || null })}`);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, router, pathname, createQueryString, searchParams]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    router.push(`${pathname}?${createQueryString({ status: value })}`);
  };

  const handleSubStatusChange = (value: string) => {
    setSubStatus(value);
    router.push(`${pathname}?${createQueryString({ subStatus: value })}`);
  };

  const clearFilters = () => {
    setSearchValue("");
    setStatus("all");
    setSubStatus("all");
    router.push(pathname);
  };

  const hasFilters = searchValue || status !== "all" || subStatus !== "all";

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por empresa o puesto..."
          className="pl-9"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {(status !== "all" || subStatus !== "all") && (
                <span className="ml-1 px-1.5 py-0.5 text-[9px] font-bold bg-primary text-primary-foreground rounded-full leading-none">
                  {(status !== "all" ? 1 : 0) + (subStatus !== "all" ? 1 : 0)}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="end">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Estado</h4>
                <Select value={status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="capitalize">
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    {Object.values(StatusType).map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s.toLowerCase().replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-sm">Sub-estado</h4>
                <Select value={subStatus} onValueChange={handleSubStatusChange}>
                  <SelectTrigger className="capitalize">
                    <SelectValue placeholder="Todos los sub-estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los sub-estados</SelectItem>
                    {Object.values(SubStatusType).map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s.toLowerCase().replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground gap-2"
          >
            <X className="h-4 w-4" />
            Limpiar
          </Button>
        )}
      </div>
    </div>
  );
}
