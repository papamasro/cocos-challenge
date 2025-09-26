import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { SearchInstrumentsQuery } from '../queries/impl/search-instruments.query';
import { Inject } from '@nestjs/common';
import { IInstrumentRepository } from '../../interfaces/instrument-repository.interface';
import { Instrument } from '../../../infrastructure/persistence/entities/instrument.entity';

@QueryHandler(SearchInstrumentsQuery)
export class SearchInstrumentsHandler implements IQueryHandler<SearchInstrumentsQuery> {
  constructor(
    @Inject('IInstrumentRepository') private readonly instrumentRepository: IInstrumentRepository,
  ) {}

  async execute(query: SearchInstrumentsQuery): Promise<Instrument[]> {
    return this.instrumentRepository.search(query.searchQuery);
  }
}
