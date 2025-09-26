import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PortfolioController } from './portfolio.controller';
import { TypeOrmOrderRepository } from '../../infrastructure/persistence/repositories/typeorm-order.repository';
import { TypeOrmMarketDataRepository } from '../../infrastructure/persistence/repositories/typeorm-market-data.repository';
import { TypeOrmInstrumentRepository } from '../../infrastructure/persistence/repositories/typeorm-instrument.repository';
import { TypeOrmUserRepository } from '../../infrastructure/persistence/repositories/typeorm-user.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../../infrastructure/persistence/entities/order.entity';
import { User } from '../../infrastructure/persistence/entities/user.entity';
import { Instrument } from '../../infrastructure/persistence/entities/instrument.entity';
import { MarketData } from '../../infrastructure/persistence/entities/market-data.entity';
import { GetPortfolioHandler } from '../../core/cqrs/handlers/get-portfolio.handler';

export const QueryHandlers = [GetPortfolioHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([Order, User, Instrument, MarketData])
  ],
  controllers: [PortfolioController],
  providers: [
    ...QueryHandlers,
    { provide: 'IOrderRepository', useClass: TypeOrmOrderRepository },
    { provide: 'IMarketDataRepository', useClass: TypeOrmMarketDataRepository },
    { provide: 'IInstrumentRepository', useClass: TypeOrmInstrumentRepository },
    { provide: 'IUserRepository', useClass: TypeOrmUserRepository },
  ],
})
export class PortfolioModule {}
