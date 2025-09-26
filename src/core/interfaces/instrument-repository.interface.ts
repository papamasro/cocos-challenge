import { Instrument } from '../../infrastructure/persistence/entities/instrument.entity';
export interface IInstrumentRepository { search(query: string): Promise<Instrument[]>; findCashInstrument(): Promise<Instrument>; findById(id: number): Promise<Instrument>; }
