import { CreateOrderDto } from "../../../../infrastructure/common/dto/create-order.dto";

export class PlaceOrderCommand {
  constructor(public readonly createOrderDto: CreateOrderDto) {}
}
