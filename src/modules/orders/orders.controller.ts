import { Controller, Post, Body } from '@nestjs/common';
import { CreateOrderDto } from '../../infrastructure/common/dto/create-order.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { PlaceOrderCommand } from '../../core/cqrs/commands/impl/place-order.command';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly commandBus: CommandBus) {}
  
  @Post()
  @ApiOperation({
    summary: 'Enviar una orden al mercado',
    description: 'Permite enviar una orden de compra (BUY) o venta (SELL) de un activo, así como también ingresos (CASH_IN) o egresos (CASH_OUT) de dinero. Soporta órdenes MARKET (a precio de mercado) y LIMIT (a un precio específico).',
  })
  @ApiResponse({ status: 201, description: 'Orden creada exitosamente. El estado será `FILLED` para órdenes MARKET o `NEW` para órdenes LIMIT.' })
  @ApiResponse({ status: 400, description: 'Request inválido. Ocurre por validaciones de datos (ej: falta de precio en orden LIMIT), fondos/acciones insuficientes, o intentar comprar un monto muy bajo.' })
  @ApiResponse({ status: 404, description: 'El usuario o el instrumento no fueron encontrados, o no hay datos de mercado para una orden MARKET.' })
  @ApiResponse({ status: 500, description: 'Error interno del servidor, por ejemplo, si el instrumento "ARS" no está configurado.'})
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.commandBus.execute(new PlaceOrderCommand(createOrderDto));
  }
}
