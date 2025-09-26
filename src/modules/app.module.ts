import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PortfolioModule } from './portfolio/portfolio.module';
import { InstrumentsModule } from './instruments/instruments.module';
import { OrdersModule } from './orders/orders.module';
import { CacheModule } from './cache/cache.module';
import { CorrelationIdMiddleware } from '../infrastructure/common/middleware/correlation-id.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmAsyncConfig } from '../infrastructure/common/config/typeorm.config';
import { LoggerModule } from '../infrastructure/common/logger/logger.module';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from '../infrastructure/common/filters/http-exception.filter';

@Module({
  imports: [
    TypeOrmModule.forRootAsync(typeOrmAsyncConfig),
    CacheModule,
    LoggerModule, // <-- Importamos el nuevo módulo aquí.
    PortfolioModule,
    InstrumentsModule,
    OrdersModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ], 
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
