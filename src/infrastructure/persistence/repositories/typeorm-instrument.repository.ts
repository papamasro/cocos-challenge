import { Injectable } from '@nestjs/common';
import { IInstrumentRepository } from '../../../core/interfaces/instrument-repository.interface';
import { Instrument } from '../entities/instrument.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

@Injectable()
export class TypeOrmInstrumentRepository implements IInstrumentRepository {
  constructor(@InjectRepository(Instrument) private readonly repo: Repository<Instrument>) {}

  findById(id: number): Promise<Instrument> {
    return this.repo.findOneBy({ id });
  }

  findCashInstrument(): Promise<Instrument> {
    return this.repo.findOneBy({ type: 'MONEDA' });
  }

  search(query: string): Promise<Instrument[]> {
    return this.repo.find({
      where: [
        { ticker: ILike(`%${query}%`) },
        { name: ILike(`%${query}%`) },
      ],
    });
  }
}
