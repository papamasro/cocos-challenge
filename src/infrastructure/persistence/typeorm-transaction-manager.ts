import { Injectable } from '@nestjs/common';
import { ITransactionManager } from '../../core/interfaces/transaction-manager.interface';
import { DataSource } from 'typeorm';

@Injectable()
export class TypeOrmTransactionManager implements ITransactionManager {
  constructor(private readonly dataSource: DataSource) {}

  async runInTransaction<T>(fn: (entityManager: any) => Promise<T>): Promise<T> {
    return this.dataSource.transaction(fn);
  }
}
