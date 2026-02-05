import { Module } from '@nestjs/common';
import { ApplicationsModule } from './applications/applications.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [ConfigModule.forRoot(), ApplicationsModule, PrismaModule],
})
export class AppModule {}
