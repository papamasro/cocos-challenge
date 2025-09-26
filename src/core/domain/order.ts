import Decimal from 'decimal.js';
import { CreateOrderDto } from '../../infrastructure/common/dto/create-order.dto';
export class Order {
  id: number; userId: number; instrumentId: number;
  side: 'BUY' | 'SELL' | 'CASH_IN' | 'CASH_OUT';
  type: 'MARKET' | 'LIMIT';
  status: 'NEW' | 'FILLED' | 'REJECTED' | 'CANCELLED';
  size: Decimal; price: Decimal; datetime: Date;
  public static create(userId: number, dto: CreateOrderDto): Order {
    const order = new Order();
    order.userId = userId; order.instrumentId = dto.instrumentId;
    order.side = dto.side as any; order.type = dto.type as any;
    order.size = dto.size ? new Decimal(dto.size) : null;
    order.price = dto.price ? new Decimal(dto.price) : null;
    order.status = 'NEW'; order.datetime = new Date();
    return order;
  }
  public fill(): void { if (this.status === 'NEW' || this.status === 'FILLED') { this.status = 'FILLED'; } }
  public reject(): void { this.status = 'REJECTED'; }
}
