import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PlaceOrderCommand } from '../commands/impl/place-order.command';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Inject, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { IOrderRepository } from '../../interfaces/order-repository.interface';
import { IMarketDataRepository } from '../../interfaces/market-data-repository.interface';
import { ITransactionManager } from '../../interfaces/transaction-manager.interface';
import { Order } from '../../domain/order';
import { InsufficientFundsException } from '../../exceptions/insufficient-funds.exception';
import { InsufficientSharesException } from '../../exceptions/insufficient-shares.exception';
import { IInstrumentRepository } from '../../interfaces/instrument-repository.interface';
import { IUserRepository } from '../../interfaces/user-repository.interface';
import { UserNotFoundException } from '../../exceptions/user-not-found.exception';
import Decimal from 'decimal.js';
import { CustomLogger } from '../../../infrastructure/common/logger/custom-logger.service';

@CommandHandler(PlaceOrderCommand)
export class PlaceOrderHandler implements ICommandHandler<PlaceOrderCommand> {
  constructor(
    private readonly logger: CustomLogger,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @Inject('IUserRepository') private readonly userRepo: IUserRepository,
    @Inject('IOrderRepository') private readonly orderRepo: IOrderRepository,
    @Inject('IMarketDataRepository') private readonly marketDataRepo: IMarketDataRepository,
    @Inject('IInstrumentRepository') private readonly instrumentRepo: IInstrumentRepository,
    @Inject('ITransactionManager') private readonly txManager: ITransactionManager,
  ) {
      this.logger.setContext(PlaceOrderHandler.name);
  }

  async execute(command: PlaceOrderCommand) {
    const { createOrderDto } = command;
    this.logger.log(`Handling PlaceOrderCommand for userId: ${createOrderDto.userId}`);
    
    const savedOrder = await this.txManager.runInTransaction(async (transactionalEntityManager) => {
        const user = await this.userRepo.findById(createOrderDto.userId, transactionalEntityManager);
        if (!user) {
            this.logger.warn(`User not found for userId: ${createOrderDto.userId}`);
            throw new UserNotFoundException(createOrderDto.userId);
        }

        const order = Order.create(createOrderDto.userId, createOrderDto);
        const cashInstrument = await this.instrumentRepo.findCashInstrument();
        if (!cashInstrument) throw new InternalServerErrorException('Cash instrument not found');
        if (order.side === 'CASH_IN' || order.side === 'CASH_OUT') {
            order.instrumentId = cashInstrument.id;
            order.price = new Decimal(1);
            order.fill();
            return this.orderRepo.save(order, transactionalEntityManager);
        }
        const latestMarketData = await this.marketDataRepo.findLatestByInstrumentId(order.instrumentId);
        if (!latestMarketData && order.type === 'MARKET') {
            throw new NotFoundException('No market data for this instrument, cannot place MARKET order.');
        }
        const executionPrice = order.type === 'LIMIT' ? order.price : new Decimal(latestMarketData.close);
        order.price = executionPrice;
        if (createOrderDto.totalAmount) {
            if (!executionPrice || executionPrice.isZero()) {
                throw new BadRequestException("Cannot calculate order size with zero price.");
            }
            order.size = new Decimal(createOrderDto.totalAmount).dividedBy(executionPrice).floor();
        }
        if (!order.size || order.size.isZero()) {
            throw new BadRequestException("Order size cannot be zero. This might happen if totalAmount is too low for the current price.");
        }
        if (order.side === 'BUY') {
            const availableCash = await this.orderRepo.calculateCashBalance(order.userId, cashInstrument.id, transactionalEntityManager);
            const totalCost = order.size.times(executionPrice);
            if (totalCost.greaterThan(availableCash)) {
            order.reject();
            await this.orderRepo.save(order, transactionalEntityManager);
            throw new InsufficientFundsException();
            }
        } else if (order.side === 'SELL') {
            const availableShares = await this.orderRepo.calculateInstrumentHoldings(order.userId, order.instrumentId, transactionalEntityManager);
            if (order.size.greaterThan(availableShares)) {
            order.reject();
            await this.orderRepo.save(order, transactionalEntityManager);
            throw new InsufficientSharesException();
            }
        }
        if (order.type === 'MARKET') order.fill();
        return this.orderRepo.save(order, transactionalEntityManager);
    });

    if (savedOrder.status === 'FILLED') {
      const cacheKey = `portfolio:${savedOrder.userId}`;
      this.logger.log(`[Cache] Invalidating cache for key: ${cacheKey}`);
      await this.cacheManager.del(cacheKey);
    }

    this.logger.log(`Order ${savedOrder.id} processed with status: ${savedOrder.status}`);
    return savedOrder;
  }
}
