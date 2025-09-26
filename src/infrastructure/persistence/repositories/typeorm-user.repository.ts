import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../../../core/interfaces/user-repository.interface';
import { User } from '../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findById(id: number, manager?: EntityManager): Promise<User | null> {
    const repository = manager ? manager.getRepository(User) : this.repo;
    return repository.findOneBy({ id });
  }
}
