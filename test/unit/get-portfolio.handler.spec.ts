import { Test, TestingModule } from '@nestjs/testing';
import { GetPortfolioHandler } from '../../src/core/cqrs/handlers/get-portfolio.handler';
import { IUserRepository } from '../../src/core/interfaces/user-repository.interface';
import { IOrderRepository } from '../../src/core/interfaces/order-repository.interface';
import { IMarketDataRepository } from '../../src/core/interfaces/market-data-repository.interface';
import { IInstrumentRepository } from '../../src/core/interfaces/instrument-repository.interface';
import { CustomLogger } from '../../src/infrastructure/common/logger/custom-logger.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { UserNotFoundException } from '../../src/core/exceptions/user-not-found.exception';
import { GetPortfolioQuery } from '../../src/core/cqrs/queries/impl/get-portfolio.query';
import Decimal from 'decimal.js';
import { User } from '../../src/infrastructure/persistence/entities/user.entity';

describe('GetPortfolioHandler', () => {
  let handler: GetPortfolioHandler;
  let userRepo: IUserRepository;
  let cacheManager: any;

  const mockUserRepo = { findById: jest.fn() };
  const mockOrderRepo = { calculateCashBalance: jest.fn(), findAllFilledOrdersByUserId: jest.fn() };
  const mockMarketDataRepo = { findLatestByInstrumentId: jest.fn() };
  const mockInstrumentRepo = { findCashInstrument: jest.fn() };
  const mockLogger = { setContext: jest.fn(), log: jest.fn(), warn: jest.fn() };
  const mockCacheManager = { get: jest.fn(), set: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPortfolioHandler,
        { provide: CustomLogger, useValue: mockLogger },
        { provide: CACHE_MANAGER, useValue: mockCacheManager },
        { provide: 'IUserRepository', useValue: mockUserRepo },
        { provide: 'IOrderRepository', useValue: mockOrderRepo },
        { provide: 'IMarketDataRepository', useValue: mockMarketDataRepo },
        { provide: 'IInstrumentRepository', useValue: mockInstrumentRepo },
      ],
    }).compile();

    handler = module.get<GetPortfolioHandler>(GetPortfolioHandler);
    userRepo = module.get<IUserRepository>('IUserRepository');
    cacheManager = module.get(CACHE_MANAGER);
    
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should throw UserNotFoundException if user does not exist', async () => {
    const query = new GetPortfolioQuery(999);
    mockUserRepo.findById.mockResolvedValue(null);

    await expect(handler.execute(query)).rejects.toThrow(UserNotFoundException);
    expect(mockUserRepo.findById).toHaveBeenCalledWith(999);
  });

  it('should return portfolio from cache if it exists (cache hit)', async () => {
    const userId = 1;
    const query = new GetPortfolioQuery(userId);
    const cachedPortfolio = { totalAccountValue: '1000.00', availablePesos: '500.00', assets: [] };

    mockUserRepo.findById.mockResolvedValue({ id: userId } as User);
    mockCacheManager.get.mockResolvedValue(cachedPortfolio);

    const result = await handler.execute(query);

    expect(result).toEqual(cachedPortfolio);
    expect(mockCacheManager.get).toHaveBeenCalledWith(`portfolio:${userId}`);
    expect(mockOrderRepo.calculateCashBalance).not.toHaveBeenCalled();
  });

  it('should calculate, cache, and return portfolio if not in cache (cache miss)', async () => {
    const userId = 1;
    const query = new GetPortfolioQuery(userId);

    // Mock setup for a cache miss and calculation
    mockUserRepo.findById.mockResolvedValue({ id: userId } as User);
    mockCacheManager.get.mockResolvedValue(null);
    mockInstrumentRepo.findCashInstrument.mockResolvedValue({ id: 66, type: 'MONEDA' } as any);
    mockOrderRepo.calculateCashBalance.mockResolvedValue(new Decimal(1000));
    mockOrderRepo.findAllFilledOrdersByUserId.mockResolvedValue([]); // No assets for simplicity

    const result = await handler.execute(query);

    expect(result.totalAccountValue).toBe('1000.00');
    expect(result.availablePesos).toBe('1000.00');
    expect(result.assets).toEqual([]);
    expect(mockCacheManager.set).toHaveBeenCalledWith(`portfolio:${userId}`, result, 300);
  });
});
