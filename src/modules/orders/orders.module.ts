import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { PlaceOrderHandler } from '../../core/cqrs/handlers/place-order.handler';
import { TypeOrmOrderRepository } from '../../infrastructure/persistence/repositories/typeorm-order.repository';
import { TypeOrmMarketDataRepository } from '../../infrastructure/persistence/repositories/typeorm-market-data.repository';
import { TypeOrmInstrumentRepository } from '../../infrastructure/persistence/repositories/typeorm-instrument.repository';
import { TypeOrmUserRepository } from '../../infrastructure/persistence/repositories/typeorm-user.repository';
import { TypeOrmTransactionManager } from '../../infrastructure/persistence/typeorm-transaction-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../../infrastructure/persistence/entities/order.entity';
import { User } from '../../infrastructure/persistence/entities/user.entity';
import { Instrument } from '../../infrastructure/persistence/entities/instrument.entity';
import { MarketData } from '../../infrastructure/persistence/entities/market-data.entity';
import { CqrsModule } from '@nestjs/cqrs';
import { TransactionWebClient } from '../../infrastructure/persistence/webclients/transaction.webclient';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([Order, User, Instrument, MarketData])
  ],
  controllers: [OrdersController],
  providers: [
    PlaceOrderHandler,
    TransactionWebClient, // Añadir el WebClient como provider
    { provide: 'IOrderRepository', useClass: TypeOrmOrderRepository },
    { provide: 'IMarketDataRepository', useClass: TypeOrmMarketDataRepository },
    { provide: 'IInstrumentRepository', useClass: TypeOrmInstrumentRepository },
    { provide: 'IUserRepository', useClass: TypeOrmUserRepository },
    { provide: 'ITransactionManager', useClass: TypeOrmTransactionManager },
  ],
})
export class OrdersModule {}
