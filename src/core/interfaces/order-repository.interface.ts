import { Order as OrmOrder } from '../../infrastructure/persistence/entities/order.entity';
import Decimal from 'decimal.js';
import { Order } from '../domain/order';
import { EntityManager } from 'typeorm';
export interface IOrderRepository {
  save(order: Order, manager?: EntityManager): Promise<OrmOrder>;
  calculateInstrumentHoldings(userId: number, instrumentId: number, manager?: EntityManager): Promise<Decimal>;
  calculateCashBalance(userId: number, cashInstrumentId: number, manager?: EntityManager): Promise<Decimal>;
  findAllFilledOrdersByUserId(userId: number, manager?: EntityManager): Promise<OrmOrder[]>;
}
