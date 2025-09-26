import { IsInt, IsString, IsIn, IsOptional, IsNumberString, ValidateIf, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: 1, description: 'ID del usuario que envía la orden.' })
  @IsInt() @Min(1) @Type(() => Number)
  userId: number;

  @ApiProperty({ example: 47, description: 'ID del instrumento a operar (ej: 47 para PAMP).' })
  @IsInt() @Min(1) @Type(() => Number)
  instrumentId: number;

  @ApiProperty({ example: 'BUY', enum: ['BUY', 'SELL', 'CASH_IN', 'CASH_OUT'], description: 'Lado de la orden.' })
  @IsString() @IsIn(['BUY', 'SELL', 'CASH_IN', 'CASH_OUT'])
  side: string;

  @ApiProperty({ example: 'MARKET', enum: ['MARKET', 'LIMIT'], description: 'Tipo de orden.' })
  @IsString() @IsIn(['MARKET', 'LIMIT'])
  type: string;

  @ApiProperty({ example: '10', required: false, description: 'Cantidad de acciones. Usar `size` O `totalAmount`.' })
  @IsOptional() @IsNumberString() @ValidateIf((o) => !o.totalAmount)
  size?: string;

  @ApiProperty({ example: '25000', required: false, description: 'Monto total en ARS a invertir. La API calculará la cantidad de acciones. Usar `size` O `totalAmount`.' })
  @IsOptional() @IsNumberString() @ValidateIf((o) => !o.size)
  totalAmount?: string;

  @ApiProperty({ example: '950.50', required: false, description: 'Precio por acción. Requerido solo para órdenes de tipo `LIMIT`.' })
  @IsOptional() @IsNumberString() @ValidateIf((o) => o.type === 'LIMIT')
  price?: string;
}
