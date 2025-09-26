import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Instrument } from './instrument.entity';

@Entity({ name: 'marketdata' })
export class MarketData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'instrumentId' })
  instrumentId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  high: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  low: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  open: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  close: number;

  @Column({ name: 'previousClose', type: 'decimal', precision: 10, scale: 2, nullable: true })
  previousClose: number;

  @Column({ type: 'date' })
  date: Date;

  @ManyToOne(() => Instrument, (instrument) => instrument.marketData)
  @JoinColumn({ name: 'instrumentId' })
  instrument: Instrument;
}
