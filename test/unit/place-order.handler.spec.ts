import { Test, TestingModule } from '@nestjs/testing';
import { PlaceOrderHandler } from '../../src/core/cqrs/handlers/place-order.handler';
import { IUserRepository } from '../../src/core/interfaces/user-repository.interface';
import { IOrderRepository } from '../../src/core/interfaces/order-repository.interface';
import { IMarketDataRepository } from '../../src/core/interfaces/market-data-repository.interface';
import { IInstrumentRepository } from '../../src/core/interfaces/instrument-repository.interface';
import { ITransactionManager } from '../../src/core/interfaces/transaction-manager.interface';
import { CustomLogger } from '../../src/infrastructure/common/logger/custom-logger.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { PlaceOrderCommand } from '../../src/core/cqrs/commands/impl/place-order.command';
import { UserNotFoundException } from '../../src/core/exceptions/user-not-found.exception';
import { InsufficientFundsException } from '../../src/core/exceptions/insufficient-funds.exception';
import Decimal from 'decimal.js';
import { User } from '../../src/infrastructure/persistence/entities/user.entity';

describe('PlaceOrderHandler', () => {
  let handler: PlaceOrderHandler;

  const mockUserRepo = { findById: jest.fn() };
  const mockOrderRepo = { save: jest.fn(), calculateCashBalance: jest.fn(), calculateInstrumentHoldings: jest.fn() };
  const mockMarketDataRepo = { findLatestByInstrumentId: jest.fn() };
  const mockInstrumentRepo = { findCashInstrument: jest.fn() };
  const mockTxManager = { runInTransaction: jest.fn((fn) => fn('mock_tx_manager')) };
  const mockLogger = { setContext: jest.fn(), log: jest.fn(), warn: jest.fn() };
  const mockCacheManager = { del: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaceOrderHandler,
        { provide: CustomLogger, useValue: mockLogger },
        { provide: CACHE_MANAGER, useValue: mockCacheManager },
        { provide: 'IUserRepository', useValue: mockUserRepo },
        { provide: 'IOrderRepository', useValue: mockOrderRepo },
        { provide: 'IMarketDataRepository', useValue: mockMarketDataRepo },
        { provide: 'IInstrumentRepository', useValue: mockInstrumentRepo },
        { provide: 'ITransactionManager', useValue: mockTxManager },
      ],
    }).compile();

    handler = module.get<PlaceOrderHandler>(PlaceOrderHandler);
    jest.clearAllMocks();
  });

  it('should throw UserNotFoundException if user does not exist', async () => {
    const dto = { userId: 999, instrumentId: 47, side: 'BUY', type: 'MARKET', size: '10' };
    const command = new PlaceOrderCommand(dto as any);
    mockUserRepo.findById.mockResolvedValue(null);
    
    await expect(handler.execute(command)).rejects.toThrow(UserNotFoundException);
  });

  it('should successfully place a FILLED market buy order and invalidate cache', async () => {
    const dto = { userId: 1, instrumentId: 47, side: 'BUY', type: 'MARKET', size: '10' };
    const command = new PlaceOrderCommand(dto as any);

    mockUserRepo.findById.mockResolvedValue({ id: 1 } as User);
    mockInstrumentRepo.findCashInstrument.mockResolvedValue({ id: 66 } as any);
    mockMarketDataRepo.findLatestByInstrumentId.mockResolvedValue({ close: '900.00' } as any);
    mockOrderRepo.calculateCashBalance.mockResolvedValue(new Decimal(10000));
    mockOrderRepo.save.mockResolvedValue({ id: 123, status: 'FILLED', userId: 1 });

    const result = await handler.execute(command);

    expect(result.status).toBe('FILLED');
    expect(mockOrderRepo.save).toHaveBeenCalled();
    expect(mockCacheManager.del).toHaveBeenCalledWith('portfolio:1');
  });

  it('should throw InsufficientFundsException if cash balance is too low', async () => {
    const dto = { userId: 1, instrumentId: 47, side: 'BUY', type: 'MARKET', size: '10' };
    const command = new PlaceOrderCommand(dto as any);

    mockUserRepo.findById.mockResolvedValue({ id: 1 } as User);
    mockInstrumentRepo.findCashInstrument.mockResolvedValue({ id: 66 } as any);
    mockMarketDataRepo.findLatestByInstrumentId.mockResolvedValue({ close: '900.00' } as any);
    mockOrderRepo.calculateCashBalance.mockResolvedValue(new Decimal(8000)); // Not enough for a 9000 cost

    await expect(handler.execute(command)).rejects.toThrow(InsufficientFundsException);
    const savedOrder = mockOrderRepo.save.mock.calls[0][0];
    expect(savedOrder.status).toBe('REJECTED');
  });
});
