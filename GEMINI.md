# 📑 Guía de Arquitectura Monorepo - TrackMyJob (v2.0)

Este documento es la **Fuente de Verdad** para la arquitectura del proyecto. Todo agente debe seguir estas reglas para asegurar la integridad del sistema.

---

## 🏗️ Estructura del Proyecto (NPM Workspaces)

-   `/apps/frontend`: Next.js (App Router). Consume `@trackmyjob/common/browser`.
-   `/apps/backend`: NestJS + Prisma. Consume `@trackmyjob/common/server`.
-   `/packages/common`: Núcleo de la lógica compartida.

---

## 📜 El Contrato Compartido (`@trackmyjob/common`)

### 1. Puntos de Entrada (Entry Points)
Para evitar que dependencias de servidor (como Prisma) lleguen al navegador, usamos puntos de entrada estrictos:
- **`@trackmyjob/common/browser`**: Solo tipos de TS, esquemas de Zod y constantes. **Seguro para el frontend.**
- **`@trackmyjob/common/server`**: Incluye el Cliente de Prisma y lógica de servidor. **Solo para el backend.**

### 2. Contratos y DTOs (`src/contracts`)
Toda respuesta de la API debe tener un contrato definido en `common/src/contracts`.
- **Single Source of Truth:** Las interfaces de respuesta (ej. `ApplicationResponseDto`) deben ser compartidas para que el frontend sepa exactamente qué recibe.

### 3. Reglas de Validación (Zod)
- **Coerción:** Usar `z.coerce` para fechas y números (los formularios siempre envían strings).
- **Enums de Prisma:** Usar `z.nativeEnum(PrismaEnum)` importado desde los archivos generados.
- **Limpieza:** Usar `.trim()` en todos los campos de texto.

---

## 🛡️ Filosofía de Auditoría (`AuditLog`)

- **Inmutabilidad:** Los registros de auditoría nunca se editan ni se borran.
- **Diario de Eventos:** El `AuditLog` no es solo para cambios de estado; sirve para guardar cualquier hito o nota relevante de la postulación.
- **Condición de Disparo:** Se genera un log si: Cambia el `status`, cambia el `subStatus` o se envía una `auditLogNote`.

---

## 🛠️ Reglas de Desarrollo Críticas

### 1. Gestión de Dependencias
**PROHIBIDO** ejecutar `npm install` dentro de las subcarpetas.
- ✅ **Siempre desde la raíz:** `npm install <pkg> -w <workspace>`
- Solo debe existir un `package-lock.json` en la raíz del proyecto.

### 2. Resolución de Módulos
No uses alias de rutas (`paths`) en `tsconfig.json` para apuntar a archivos internos de `common`. Deja que Node.js resuelva a través de los `exports` definidos en el `package.json` de `common`.

---
*G-Arch - Architecture Master*
