import { ConsoleLogger, Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class CustomLogger extends ConsoleLogger {
  constructor(private readonly cls: ClsService) {
    super();
  }

  protected formatPid(pid: number): string {
    const correlationId = this.cls.get('correlationId');
    return correlationId ? `[CorrelationID: ${correlationId}] ` : super.formatPid(pid);
  }
}
