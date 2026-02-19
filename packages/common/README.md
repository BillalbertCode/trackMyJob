packages/shared/
├── src/
│   ├── contracts/
│   │   ├── applications/
│   │   │   ├── create-application.dto.ts
│   │   │   └── application-response.dto.ts
│   │   └── users/
│   ├── domain/
│   │   ├── enums.ts          # StatusType, SubStatusType
│   │   └── constants.ts      # Códigos error, mensajes
│   ├── prisma/
│   │   ├── types.ts          # ApplicationWithLogs, GetPayload
│   │   └── client.ts         # Extended PrismaClient
│   └── validation/
│       ├── application.schema.ts  # Zod + IApplication
│       └── index.ts
├── prisma/
│   └── schema.prisma         # MASTER schema
├── package.json
└── tsconfig.json


---

**Evita la "Doble Definición" (Zod es tu amigo)**
  No escribas una interface manualmente y luego un Zod Schema que diga lo mismo.
  Es ineficiente y propenso a errores.
