import { MarketData } from '../../infrastructure/persistence/entities/market-data.entity';
export interface IMarketDataRepository { findLatestByInstrumentId(instrumentId: number): Promise<MarketData | null>; }
