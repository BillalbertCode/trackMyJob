
    1 packages/common/src/
    2 ├── browser.ts          # Punto de entrada para el Frontend
    3 ├── server.ts           # Punto de entrada para el Backend
    4 ├── schemas/            # Esquemas de Zod (Validación + Tipos inferidos)
    5 │   └── application.schema.ts
    6 ├── interfaces/         # Interfaces puras de TypeScript (DTOs, Respuestas
      API)
    7 │   ├── api-responses.ts
    8 │   └── application.interface.ts
    9 ├── constants/          # Enums, mensajes de error, códigos de estado   
    10 │   └── error-codes.ts
    11 └── api/                # Definición de "contratos" (firmas de métodos/promesas)
    12     └── application.contract.ts


---

**Evita la "Doble Definición" (Zod es tu amigo)**
  No escribas una interface manualmente y luego un Zod Schema que diga lo mismo.
  Es ineficiente y propenso a errores.
