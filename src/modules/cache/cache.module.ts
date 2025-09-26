import { CacheModule as NestCacheModule, CacheStore } from '@nestjs/cache-manager';
import { Module, Global } from '@nestjs/common';
import { redisStore } from 'cache-manager-redis-store';
import { ClsModule } from 'nestjs-cls';

@Global()
@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true, generateId: false },
    }),
    NestCacheModule.registerAsync({
      useFactory: async () => {
        const store = await redisStore({
          socket: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
          },
          ttl: 600, // 10 minutos
        });
        return {
          store: store as unknown as CacheStore,
        };
      },
    }),
  ],
  exports: [NestCacheModule, ClsModule],
})
export class CacheModule {}