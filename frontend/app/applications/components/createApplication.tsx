// Refacotirzar componente, no usa shadcn de una forma adecuada, esto fue generado por IA
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast, { Toaster } from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';


import { Save, Send, Trash2, Plus, NotepadText, Trash, FileCheck, FileX, ServerOff, ChevronDownIcon, CalendarIcon } from 'lucide-react';
import {
  StatusType,
  SubStatusType,
  LanguageType,
  JobType,
  CreateApplicationSchema,
  CreateApplication,
} from '@trackmyjob/common/browser';
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";

const DRAFT_KEY = 'application-form-draft';
const DRAFT_INTERVAL = 5000;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function ApplicationFormDialog() {
  const [open, setOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  
  const form = useForm<CreateApplication>({
    resolver: zodResolver(CreateApplicationSchema),
    defaultValues: {
      companyName: "",
      positionName: "",
      postulationPlatform: "",
      status: StatusType.SOLICITADO,
      jobUrl: "",
      platformFound: "",
      salaryRange: "",
      location: "",
      typeContract: "",
      aboutJob: "",
      cvSend: "",
      notes: "",
      offerDate: undefined,
      experienceRequired: 0,
      userScore: 0,
    },
    mode: "onBlur",
  });

  // Helper to update date and time correctly
  const handleDateChange = (newDate: Date | undefined, currentTime: string, onChange: (d: Date | undefined) => void) => {
    if (!newDate) {
      onChange(undefined);
      return;
    }
    const [hours, minutes, seconds] = currentTime.split(":").map(Number);
    const updatedDate = new Date(newDate);
    updatedDate.setHours(hours || 0, minutes || 0, seconds || 0);
    onChange(updatedDate);
  };

  const handleTimeChange = (newTime: string, currentDate: Date | undefined, onChange: (d: Date | undefined) => void) => {
    if (!currentDate) return;
    const [hours, minutes, seconds] = newTime.split(":").map(Number);
    const updatedDate = new Date(currentDate);
    updatedDate.setHours(hours || 0, minutes || 0, seconds || 0);
    onChange(updatedDate);
  };


  // Lógica de Borrador
  const saveDraft = useCallback(() => {
    const currentData = form.getValues();
    if (form.formState.isDirty) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(currentData));
    }
  }, [form]);

  const loadDraft = useCallback(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        form.reset(parsedDraft);
        toast.success('Borrador cargado', { icon: <NotepadText/> });
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  }, [form]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    form.reset();
    toast.success('Borrador eliminado', { icon: <Trash/> });
    setOpen(false); // Close the dialog after clearing the draft
  };

  useEffect(() => {
    if (open) {
      loadDraft();
    }
  }, [open, loadDraft]);

  useEffect(() => {
    if (!open) return;
    const interval = setInterval(saveDraft, DRAFT_INTERVAL);
    return () => clearInterval(interval);
  }, [open, saveDraft]);

  // Lógica de Envío
  const onSubmit = async (data: CreateApplication) => {
    if (!API_URL) {
      toast.error("La URL de la API no está configurada.", { icon: <ServerOff/> });
      return;
    }

    // Clean up empty strings for optional fields before sending
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== "")
    );
    // Convert number fields that might be empty strings to undefined
    if (cleanedData.experienceRequired === "") delete cleanedData.experienceRequired;
    if (cleanedData.userScore === "") delete cleanedData.userScore;


    try {
      const response = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanedData),
      });

      const responseData = await response.json();

      if (response.ok) {
        toast.success('¡Aplicación creada exitosamente!', {
          icon: <FileCheck/>,
          duration: 4000,
        });
        clearDraft();
        setOpen(false);
      } else {
        toast.error(responseData.message || 'Error al crear la aplicación', {
          icon: <FileX/>,
          duration: 4000,
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Error de conexión con el servidor', {
        icon: <ServerOff/>,
        duration: 4000,
      });
    }
  };


  return (
    <>
      <Toaster position="top-right" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="icon" className="rounded-full">
            <Plus/>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Crear Nueva Aplicación</DialogTitle>
            <DialogDescription>
              Completa el formulario con los detalles de tu aplicación laboral
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[60vh] pr-4">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Company Name */}
                <Controller
                  name="companyName"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>
                        Nombre de la Empresa <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id={field.name}
                        {...field}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                {/* Position Name */}
                <Controller
                  name="positionName"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>
                        Nombre de la Posición <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id={field.name}
                        {...field}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="platformFound"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Plataforma Encontrada</Label>
                      <Input
                        id={field.name}
                        {...field}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="postulationPlatform"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>
                        Plataforma de Postulación <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id={field.name}
                        {...field}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <Controller
                name="jobUrl"
                control={form.control}
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>URL del Trabajo</Label>
                    <Input
                      id={field.name}
                      type="url"
                      {...field}
                      placeholder="https://ejemplo.com/job"
                      className={fieldState.invalid ? 'border-destructive' : ''}
                    />
                    {fieldState.error && (
                      <p className="text-sm text-destructive">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="experienceRequired"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Experiencia Requerida (años)</Label>
                      <Input
                        id={field.name}
                        type="number"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : "")}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="language"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Idioma</Label>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Seleccionar idioma" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(LanguageType).map((lang) => (
                            <SelectItem key={lang} value={lang}>
                              {lang}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="salaryRange"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Rango Salarial</Label>
                      <Input
                        id={field.name}
                        {...field}
                        placeholder="$50,000 - $70,000"
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="location"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Ubicación</Label>
                      <Input
                        id={field.name}
                        {...field}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="typeJob"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Tipo de Trabajo</Label>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(JobType).map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="typeContract"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Tipo de Contrato</Label>
                      <Input
                        id={field.name}
                        {...field}
                        placeholder="Full-time, Part-time, etc."
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <Controller
                name="aboutJob"
                control={form.control}
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Acerca del Trabajo</Label>
                    <Textarea
                      id={field.name}
                      {...field}
                      rows={3}
                      className={fieldState.invalid ? 'border-destructive' : ''}
                    />
                    {fieldState.error && (
                      <p className="text-sm text-destructive">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="userScore"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Puntuación (0-100)</Label>
                      <Input
                        id={field.name}
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : "")}
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="cvSend"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>CV Enviado</Label>
                      <Input
                        id={field.name}
                        {...field}
                        placeholder="Nombre del CV"
                        className={fieldState.invalid ? 'border-destructive' : ''}
                      />
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <Controller
                name="notes"
                control={form.control}
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <Label htmlFor={field.name}>Notas</Label>
                    <Textarea
                      id={field.name}
                      {...field}
                      rows={3}
                      className={fieldState.invalid ? 'border-destructive' : ''}
                    />
                    {fieldState.error && (
                      <p className="text-sm text-destructive">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="status"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Estado</Label>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(StatusType).map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="subStatus"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor={field.name}>Sub-Estado</Label>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger id={field.name}>
                          <SelectValue placeholder="Seleccionar sub-estado" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(SubStatusType).map((subStatus) => (
                            <SelectItem key={subStatus} value={subStatus}>
                              {subStatus}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.error && (
                        <p className="text-sm text-destructive">{fieldState.error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <Controller
                name="offerDate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <FieldGroup className="flex-row items-end gap-4">
                    <Field className="flex-1">
                      <FieldLabel htmlFor="offer-date-picker">Fecha de Oferta</FieldLabel>
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            id="offer-date-picker"
                            className={cn(
                              "w-full justify-between font-normal h-10 px-3",
                              !field.value && "text-muted-foreground",
                              fieldState.invalid && "border-destructive"
                            )}
                          >
                            <span className="truncate">
                              {field.value instanceof Date ? format(field.value, "PPP") : "Seleccionar fecha"}
                            </span>
                            <CalendarIcon className="h-4 w-4 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value instanceof Date ? field.value : undefined}
                            onSelect={(d) => {
                              const currentTime = field.value instanceof Date 
                                ? format(field.value, "HH:mm:ss") 
                                : "00:00:00";
                              handleDateChange(d, currentTime, field.onChange);
                              setDateOpen(false);
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </Field>
                    <Field className="w-32">
                      <FieldLabel htmlFor="offer-time-picker">Hora</FieldLabel>
                      <Input
                        type="time"
                        id="offer-time-picker"
                        step="1"
                        className={cn(
                          "bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none h-10",
                          fieldState.invalid && "border-destructive"
                        )}
                        value={field.value instanceof Date ? format(field.value, "HH:mm:ss") : ""}
                        onChange={(e) => {
                          handleTimeChange(e.target.value, field.value instanceof Date ? field.value : new Date(), field.onChange);
                        }}
                      />
                    </Field>
                    {fieldState.error && (
                      <FieldError className="basis-full">{fieldState.error.message}</FieldError>
                    )}
                  </FieldGroup>
                )}
              />
            </form>
          </ScrollArea>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={clearDraft}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Borrar
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={saveDraft}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              Guardar Borrador
            </Button>
            <Button
              type="submit"
              onClick={form.handleSubmit(onSubmit)}
              disabled={form.formState.isSubmitting}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              {form.formState.isSubmitting ? 'Enviando...' : 'Enviar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}