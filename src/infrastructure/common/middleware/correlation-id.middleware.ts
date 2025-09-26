import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  constructor(private readonly cls: ClsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const correlationId = req.header('X-Correlation-ID') || uuidv4();
    this.cls.run(() => {
        this.cls.set('correlationId', correlationId);
        res.setHeader('X-Correlation-ID', correlationId);
        next();
    });
  }
}
