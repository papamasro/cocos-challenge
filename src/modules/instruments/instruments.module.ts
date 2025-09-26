import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { InstrumentsController } from './instruments.controller';
import { TypeOrmInstrumentRepository } from '../../infrastructure/persistence/repositories/typeorm-instrument.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Instrument } from '../../infrastructure/persistence/entities/instrument.entity';
import { SearchInstrumentsHandler } from '../../core/cqrs/handlers/search-instruments.handler';

export const QueryHandlers = [SearchInstrumentsHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([Instrument])
  ],
  controllers: [InstrumentsController],
  providers: [
    ...QueryHandlers,
    { provide: 'IInstrumentRepository', useClass: TypeOrmInstrumentRepository }
  ],
})
export class InstrumentsModule {}
