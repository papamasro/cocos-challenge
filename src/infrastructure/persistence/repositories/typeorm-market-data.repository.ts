import { Injectable } from '@nestjs/common';
import { IMarketDataRepository } from '../../../core/interfaces/market-data-repository.interface';
import { MarketData } from '../entities/market-data.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TypeOrmMarketDataRepository implements IMarketDataRepository {
  constructor(@InjectRepository(MarketData) private readonly repo: Repository<MarketData>) {}

  findLatestByInstrumentId(instrumentId: number): Promise<MarketData | null> {
    return this.repo.findOne({ where: { instrumentId }, order: { date: 'DESC' } });
  }
}
