export interface ITransactionManager { runInTransaction<T>(fn: (client: any) => Promise<T>): Promise<T>; }
