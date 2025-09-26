import { User } from '../../infrastructure/persistence/entities/user.entity';
export interface IUserRepository { findById(id: number, manager?: any): Promise<User | null>; }
