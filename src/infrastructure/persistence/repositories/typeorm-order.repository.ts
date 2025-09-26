import { Injectable } from '@nestjs/common';
import { IOrderRepository } from '../../../core/interfaces/order-repository.interface';
import { Order as DomainOrder } from '../../../core/domain/order';
import { Order } from '../entities/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import Decimal from 'decimal.js';

@Injectable()
export class TypeOrmOrderRepository implements IOrderRepository {
  constructor(@InjectRepository(Order) private readonly repo: Repository<Order>) {}

  findAllFilledOrdersByUserId(userId: number, manager?: EntityManager): Promise<Order[]> {
    const repository = manager ? manager.getRepository(Order) : this.repo;
    return repository.find({ where: { userId, status: 'FILLED' }, relations: ['instrument'] });
  }

  async save(orderData: DomainOrder, manager?: EntityManager): Promise<Order> {
    const repository = manager ? manager.getRepository(Order) : this.repo;
    const order = repository.create({
        userId: orderData.userId,
        instrumentId: orderData.instrumentId,
        side: orderData.side,
        type: orderData.type,
        status: orderData.status,
        size: orderData.size.toNumber(),
        price: orderData.price.toNumber(),
        datetime: orderData.datetime,
    });
    return repository.save(order);
  }

  async calculateInstrumentHoldings(userId: number, instrumentId: number, manager?: EntityManager): Promise<Decimal> {
    const repository = manager ? manager.getRepository(Order) : this.repo;
    // --- CAMBIO CLAVE ---
    // Se cambia el alias de 'order' a 'o' para evitar conflictos con la palabra reservada de SQL.
    const result = await repository.createQueryBuilder('o')
        .select('SUM(CASE WHEN o.side = \'BUY\' THEN o.size ELSE -o.size END)', 'total')
        .where('o.userId = :userId', { userId })
        .andWhere('o.instrumentId = :instrumentId', { instrumentId })
        .andWhere('o.status = :status', { status: 'FILLED' })
        .getRawOne();
    return new Decimal(result.total || 0);
  }

  async calculateCashBalance(userId: number, cashInstrumentId: number, manager?: EntityManager): Promise<Decimal> {
    const repository = manager ? manager.getRepository(Order) : this.repo;
    const transactions = await repository.find({ where: { userId, status: 'FILLED' } });
    let balance = new Decimal(0);
    for (const tx of transactions) {
        if (!tx.size || !tx.price) continue;
        const size = new Decimal(tx.size);
        const price = new Decimal(tx.price);
        if (tx.instrumentId === cashInstrumentId) {
            if (tx.side === 'CASH_IN') balance = balance.plus(size);
            else if (tx.side === 'CASH_OUT') balance = balance.minus(size);
        } else {
            if (tx.side === 'BUY') balance = balance.minus(size.times(price));
            else if (tx.side === 'SELL') balance = balance.plus(size.times(price));
        }
    }
    return balance;
  }
}
