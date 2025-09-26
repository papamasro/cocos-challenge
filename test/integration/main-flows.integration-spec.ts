import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/modules/app.module';
import { DataSource } from 'typeorm';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { TransactionWebClient } from '../../src/infrastructure/persistence/webclients/transaction.webclient';
import { User } from '../../src/infrastructure/persistence/entities/user.entity';
import { Instrument } from '../../src/infrastructure/persistence/entities/instrument.entity';
import { MarketData } from '../../src/infrastructure/persistence/entities/market-data.entity';
import { Order } from '../../src/infrastructure/persistence/entities/order.entity';

const mockWebClient = {
  executeReverse: jest.fn(),
};

describe('Main Business Flows (Integration)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let cacheManager: Cache;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(TransactionWebClient)
    .useValue(mockWebClient)
    .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
    cacheManager = moduleFixture.get<Cache>(CACHE_MANAGER);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE users, instruments, orders, marketdata RESTART IDENTITY CASCADE;');
    await cacheManager.reset();
    jest.clearAllMocks();
  });

  afterAll(async () => {
    // Volvemos a la versión más simple que no intenta destruir el dataSource.
    await app.close();
  });

  describe('Flow 1: Successful Purchase and Portfolio Verification', () => {
    it('should allow a user to deposit cash, buy an asset, and see the updated portfolio', async () => {
      // Arrange
      const user = await dataSource.manager.save(User, { email: 'test@user.com', accountNumber: '12345' });
      const arsInstrument = await dataSource.manager.save(Instrument, { ticker: 'ARS', name: 'Pesos', type: 'MONEDA' });
      const pampInstrument = await dataSource.manager.save(Instrument, { ticker: 'PAMP', name: 'Pampa', type: 'ACCIONES' });
      await dataSource.manager.save(MarketData, { instrumentId: pampInstrument.id, close: 1000, date: new Date() } as any);

      // Act
      await request(app.getHttpServer()).post('/orders').send({ userId: user.id, instrumentId: arsInstrument.id, side: 'CASH_IN', type: 'MARKET', size: '100000' }).expect(201);
      await request(app.getHttpServer()).post('/orders').send({ userId: user.id, instrumentId: pampInstrument.id, side: 'BUY', type: 'MARKET', size: '15' }).expect(201);
      const response = await request(app.getHttpServer()).get(`/portfolio/${user.id}`).expect(200);
      
      // Assert
      const portfolio = response.body;
      expect(portfolio.availablePesos).toBe('85000.00');
      expect(portfolio.assets).toHaveLength(1);
    });
  });

  describe('Flow 2: Insufficient Funds and Balance Verification', () => {
    it('should reject a buy order and NOT change the user balance', async () => {
      // Arrange
      const user = await dataSource.manager.save(User, { email: 'limited@funds.com', accountNumber: '67890' });
      const arsInstrument = await dataSource.manager.save(Instrument, { ticker: 'ARS', name: 'Pesos', type: 'MONEDA' });
      const bmaInstrument = await dataSource.manager.save(Instrument, { ticker: 'BMA', name: 'Banco Macro', type: 'ACCIONES' });
      await dataSource.manager.save(MarketData, { instrumentId: bmaInstrument.id, close: 2000, date: new Date() } as any);
      await dataSource.manager.save(Order, { userId: user.id, instrumentId: arsInstrument.id, side: 'CASH_IN', type: 'MARKET', status: 'FILLED', size: 5000, price: 1, datetime: new Date() });

      // Act
      const response = await request(app.getHttpServer()).post('/orders').send({ userId: user.id, instrumentId: bmaInstrument.id, side: 'BUY', type: 'MARKET', size: '3' });
      
      // Assert
      expect(response.status).toBe(400);
      const portfolioRes = await request(app.getHttpServer()).get(`/portfolio/${user.id}`);
      expect(portfolioRes.body.availablePesos).toBe('5000.00');
    });
  });
});
