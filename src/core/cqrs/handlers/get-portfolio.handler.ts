import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetPortfolioQuery } from '../queries/impl/get-portfolio.query';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, InternalServerErrorException } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { IOrderRepository } from '../../interfaces/order-repository.interface';
import { IMarketDataRepository } from '../../interfaces/market-data-repository.interface';
import { IInstrumentRepository } from '../../interfaces/instrument-repository.interface';
import { IUserRepository } from '../../interfaces/user-repository.interface';
import { UserNotFoundException } from '../../exceptions/user-not-found.exception';
import Decimal from 'decimal.js';
import { CustomLogger } from '../../../infrastructure/common/logger/custom-logger.service';

@QueryHandler(GetPortfolioQuery)
export class GetPortfolioHandler implements IQueryHandler<GetPortfolioQuery> {
  constructor(
    private readonly logger: CustomLogger,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    @Inject('IUserRepository') private readonly userRepo: IUserRepository,
    @Inject('IOrderRepository') private readonly orderRepo: IOrderRepository,
    @Inject('IMarketDataRepository') private readonly marketDataRepo: IMarketDataRepository,
    @Inject('IInstrumentRepository') private readonly instrumentRepo: IInstrumentRepository,
  ) {
    this.logger.setContext(GetPortfolioHandler.name);
  }

  async execute(query: GetPortfolioQuery): Promise<any> {
    const { userId } = query;
    this.logger.log(`Handling GetPortfolioQuery for userId: ${userId}`);
    
    const user = await this.userRepo.findById(userId);
    if (!user) {
      this.logger.warn(`User not found for userId: ${userId}`);
      throw new UserNotFoundException(userId);
    }

    const cacheKey = `portfolio:${userId}`;
    const cachedPortfolio = await this.cacheManager.get<any>(cacheKey);
    if (cachedPortfolio) {
      this.logger.log(`[Cache] HIT for user portfolio ${userId}`);
      return cachedPortfolio;
    }
    this.logger.log(`[Cache] MISS for user portfolio ${userId}. Calculating from DB...`);

    const portfolio = await this.calculatePortfolio(userId);
    await this.cacheManager.set(cacheKey, portfolio, 300);
    this.logger.log(`Portfolio for userId: ${userId} calculated and cached.`);
    return portfolio;
  }

  private async calculatePortfolio(userId: number): Promise<any> {
    const cashInstrument = await this.instrumentRepo.findCashInstrument();
    if (!cashInstrument) {
      throw new InternalServerErrorException('Cash instrument (ARS) is not configured in the database.');
    }
    const availablePesos = await this.orderRepo.calculateCashBalance(userId, cashInstrument.id);
    const filledOrders = await this.orderRepo.findAllFilledOrdersByUserId(userId);

    const ordersByInstrument = filledOrders
      .filter((o) => o.instrumentId !== cashInstrument.id)
      .reduce((acc, order) => {
        const key = order.instrumentId;
        if (!acc[key]) acc[key] = [];
        acc[key].push(order);
        return acc;
      }, {});

    const assets = [];
    let totalAssetsValue = new Decimal(0);
    for (const instrumentId in ordersByInstrument) {
      const orders = ordersByInstrument[instrumentId];
      let quantity = new Decimal(0), totalCost = new Decimal(0), totalSharesBought = new Decimal(0);
      orders.forEach((o) => {
        const size = new Decimal(o.size);
        if (o.side === 'BUY') {
          quantity = quantity.plus(size);
          totalCost = totalCost.plus(size.times(new Decimal(o.price)));
          totalSharesBought = totalSharesBought.plus(size);
        } else if (o.side === 'SELL') {
          quantity = quantity.minus(size);
        }
      });
      if (quantity.isZero() || quantity.isNegative()) continue;
      const avgCostPrice = totalSharesBought.isZero() ? new Decimal(0) : totalCost.dividedBy(totalSharesBought);
      const marketData = await this.marketDataRepo.findLatestByInstrumentId(Number(instrumentId));
      const currentPrice = marketData ? new Decimal(marketData.close) : new Decimal(0);
      const totalMonetaryValue = quantity.times(currentPrice);
      const totalInvested = quantity.times(avgCostPrice);
      const totalReturn = totalMonetaryValue.minus(totalInvested);
      const returnPercentage = totalInvested.isZero() ? new Decimal(0) : totalReturn.dividedBy(totalInvested).times(100);
      assets.push({ ticker: orders[0].instrument.ticker, name: orders[0].instrument.name, quantity: quantity.toString(), totalMonetaryValue: totalMonetaryValue.toFixed(2), returnPercentage: returnPercentage.toFixed(2) });
      totalAssetsValue = totalAssetsValue.plus(totalMonetaryValue);
    }
    return {
      totalAccountValue: totalAssetsValue.plus(availablePesos).toFixed(2),
      availablePesos: availablePesos.toFixed(2),
      assets,
    };
  }
}
