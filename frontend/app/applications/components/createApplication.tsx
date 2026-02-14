// Refacotirzar componente, no usa shadcn de una forma adecuada, esto fue generado por IA
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import toast, { Toaster } from 'react-hot-toast';
import { Save, Send, Trash2, Plus, NotepadText, Trash, FileCheck, FileX, ServerOff } from 'lucide-react';
import {
  CreateApplicationDto,
  StatusType,
  SubStatusType,
  LanguageType,
  JobType,
} from '@/app/applications/types/enums';

const DRAFT_KEY = 'application-form-draft';
const DRAFT_INTERVAL = 3000;

interface FormErrors {
  [key: string]: string;
}

export function ApplicationFormDialog() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateApplicationDto>>({
    status: StatusType.SOLICITADO,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const saveDraft = useCallback(() => {
    if (Object.keys(formData).length > 1) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      /* toast.success('Borrador guardado automáticamente', {
        duration: 1500,
        icon: <Save/>,
      }); */
    }
  }, [formData]);

  const loadDraft = useCallback(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        setFormData(parsedDraft);
        toast.success('Borrador cargado', { icon: <NotepadText/> });
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  }, []);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setFormData({ status: StatusType.SOLICITADO });
    setErrors({});
    toast.success('Borrador eliminado', { icon: <Trash/> });
  };

  useEffect(() => {
    if (open) {
      loadDraft();
    }
  }, [open, loadDraft]);

  useEffect(() => {
    if (!open) return;

    const interval = setInterval(() => {
      saveDraft();
    }, DRAFT_INTERVAL);

    return () => clearInterval(interval);
  }, [open, saveDraft]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.companyName?.trim()) {
      newErrors.companyName = 'El nombre de la empresa es requerido';
    }

    if (!formData.positionName?.trim()) {
      newErrors.positionName = 'El nombre de la posición es requerido';
    }

    if (!formData.postulationPlatform?.trim()) {
      newErrors.postulationPlatform = 'La plataforma de postulación es requerida';
    }

    if (formData.jobUrl && !isValidUrl(formData.jobUrl)) {
      newErrors.jobUrl = 'URL inválida';
    }

    if (formData.experienceRequired !== undefined && formData.experienceRequired < 0) {
      newErrors.experienceRequired = 'La experiencia debe ser un número positivo';
    }

    if (formData.userScore !== undefined && (formData.userScore < 0 || formData.userScore > 100)) {
      newErrors.userScore = 'La puntuación debe estar entre 0 y 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Por favor, corrige los errores en el formulario');
      return;
    }

    setIsSubmitting(true);

    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/applications`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('¡Aplicación creada exitosamente!', {
          icon: <FileCheck/>,
          duration: 4000,
        });
        clearDraft();
        setOpen(false);
      } else {
        toast.error(data.message || 'Error al crear la aplicación', {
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
    } finally {
      setIsSubmitting(false);
    }
  };

  //Original de la IA
  /* const handleInputChange = (field: keyof CreateApplicationDto, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }; */
  const handleInputChange = <K extends keyof CreateApplicationDto>(
    field: K,
    value: CreateApplicationDto[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]){
        setErrors((prev)=> {
            const newErrors = {...prev};
            delete newErrors[field as string];
            return newErrors;
        })
    }
  }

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
            <form onSubmit={handleSubmit} className="space-y-4 p-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">
                    Nombre de la Empresa <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="companyName"
                    value={formData.companyName || ''}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                    className={errors.companyName ? 'border-red-500' : ''}
                  />
                  {errors.companyName && (
                    <p className="text-sm text-destructive">{errors.companyName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="positionName">
                    Nombre de la Posición <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="positionName"
                    value={formData.positionName || ''}
                    onChange={(e) => handleInputChange('positionName', e.target.value)}
                    className={errors.positionName ? 'border-red-500' : ''}
                  />
                  {errors.positionName && (
                    <p className="text-sm text-destructive">{errors.positionName}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="platformFound">Plataforma Encontrada</Label>
                  <Input
                    id="platformFound"
                    value={formData.platformFound || ''}
                    onChange={(e) => handleInputChange('platformFound', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="postulationPlatform">
                    Plataforma de Postulación <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="postulationPlatform"
                    value={formData.postulationPlatform || ''}
                    onChange={(e) => handleInputChange('postulationPlatform', e.target.value)}
                    className={errors.postulationPlatform ? 'border-red-500' : ''}
                  />
                  {errors.postulationPlatform && (
                    <p className="text-sm text-destructive">{errors.postulationPlatform}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobUrl">URL del Trabajo</Label>
                <Input
                  id="jobUrl"
                  type="url"
                  value={formData.jobUrl || ''}
                  onChange={(e) => handleInputChange('jobUrl', e.target.value)}
                  placeholder="https://ejemplo.com/job"
                  className={errors.jobUrl ? 'border-red-500' : ''}
                />
                {errors.jobUrl && (
                  <p className="text-sm text-destructive">{errors.jobUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="experienceRequired">Experiencia Requerida (años)</Label>
                  <Input
                    id="experienceRequired"
                    type="number"
                    min="0"
                    value={formData.experienceRequired || ''}
                    onChange={(e) =>
                      handleInputChange('experienceRequired', e.target.value ? Number(e.target.value) : undefined)
                    }
                    className={errors.experienceRequired ? 'border-red-500' : ''}
                  />
                  {errors.experienceRequired && (
                    <p className="text-sm text-destructive">{errors.experienceRequired}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Idioma</Label>
                  <Select
                    value={formData.language || ''}
                    onValueChange={(value) => handleInputChange('language', value as LanguageType)}
                  >
                    <SelectTrigger>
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
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salaryRange">Rango Salarial</Label>
                  <Input
                    id="salaryRange"
                    value={formData.salaryRange || ''}
                    onChange={(e) => handleInputChange('salaryRange', e.target.value)}
                    placeholder="$50,000 - $70,000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Ubicación</Label>
                  <Input
                    id="location"
                    value={formData.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="typeJob">Tipo de Trabajo</Label>
                  <Select
                    value={formData.typeJob || ''}
                    onValueChange={(value) => handleInputChange('typeJob', value as JobType)}
                  >
                    <SelectTrigger>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typeContract">Tipo de Contrato</Label>
                  <Input
                    id="typeContract"
                    value={formData.typeContract || ''}
                    onChange={(e) => handleInputChange('typeContract', e.target.value)}
                    placeholder="Full-time, Part-time, etc."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="aboutJob">Acerca del Trabajo</Label>
                <Textarea
                  id="aboutJob"
                  value={formData.aboutJob || ''}
                  onChange={(e) => handleInputChange('aboutJob', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="userScore">Puntuación (0-100)</Label>
                  <Input
                    id="userScore"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.userScore || ''}
                    onChange={(e) =>
                      handleInputChange('userScore', e.target.value ? Number(e.target.value) : undefined)
                    }
                    className={errors.userScore ? 'border-red-500' : ''}
                  />
                  {errors.userScore && (
                    <p className="text-sm text-destructive">{errors.userScore}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cvSend">CV Enviado</Label>
                  <Input
                    id="cvSend"
                    value={formData.cvSend || ''}
                    onChange={(e) => handleInputChange('cvSend', e.target.value)}
                    placeholder="Nombre del CV"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea
                  id="notes"
                  value={formData.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Estado</Label>
                  <Select
                    value={formData.status || StatusType.SOLICITADO}
                    onValueChange={(value) => handleInputChange('status', value as StatusType)}
                  >
                    <SelectTrigger>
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
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subStatus">Sub-Estado</Label>
                  <Select
                    value={formData.subStatus || ''}
                    onValueChange={(value) => handleInputChange('subStatus', value as SubStatusType)}
                  >
                    <SelectTrigger>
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
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offerDate">Fecha de Oferta</Label>
                <Input
                  id="offerDate"
                  type="date"
                  value={
                    formData.offerDate
                      ? new Date(formData.offerDate).toISOString().split('T')[0]
                      : ''
                  }
                  onChange={(e) =>
                    handleInputChange('offerDate', e.target.value ? new Date(e.target.value) : undefined)
                  }
                />
              </div>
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
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Enviando...' : 'Enviar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}


 