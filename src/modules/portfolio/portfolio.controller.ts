import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { GetPortfolioQuery } from '../../core/cqrs/queries/impl/get-portfolio.query';

@ApiTags('Portfolio')
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly queryBus: QueryBus) {}
  
  @Get(':userId')
  @ApiOperation({
    summary: 'Obtener el portfolio de un usuario',
    description: 'Calcula y devuelve el valor total de la cuenta, los pesos disponibles y el listado de activos que posee el usuario con su rendimiento.',
  })
  @ApiParam({ name: 'userId', description: 'El ID del usuario a consultar', example: 1 })
  @ApiResponse({ status: 200, description: 'Portfolio obtenido con éxito. Devuelve un objeto con el valor total, pesos y lista de activos.' })
  @ApiResponse({ status: 404, description: 'El usuario no fue encontrado.' })
  @ApiResponse({ status: 500, description: 'Error interno del servidor, por ejemplo, si el instrumento "ARS" no está configurado.' })
  getPortfolio(@Param('userId', ParseIntPipe) userId: number) {
    return this.queryBus.execute(new GetPortfolioQuery(userId));
  }
}
