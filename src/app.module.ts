import { Module } from '@nestjs/common';
import { ApplicationsModule } from './applications/applications.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), ApplicationsModule],
})
export class AppModule {}
