import { Test, TestingModule } from '@nestjs/testing';
import { SearchInstrumentsHandler } from '../../src/core/cqrs/handlers/search-instruments.handler';
import { IInstrumentRepository } from '../../src/core/interfaces/instrument-repository.interface';
import { SearchInstrumentsQuery } from '../../src/core/cqrs/queries/impl/search-instruments.query';

describe('SearchInstrumentsHandler', () => {
  let handler: SearchInstrumentsHandler;
  let repository: IInstrumentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchInstrumentsHandler,
        {
          provide: 'IInstrumentRepository',
          useValue: { search: jest.fn() },
        },
      ],
    }).compile();

    handler = module.get<SearchInstrumentsHandler>(SearchInstrumentsHandler);
    repository = module.get<IInstrumentRepository>('IInstrumentRepository');
  });

  it('should call instrumentRepository.search with the correct query', async () => {
    const searchQuery = 'PAMP';
    const query = new SearchInstrumentsQuery(searchQuery);
    
    await handler.execute(query);

    expect(repository.search).toHaveBeenCalledWith(searchQuery);
  });
});
