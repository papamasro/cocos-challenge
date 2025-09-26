import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { SearchInstrumentsQuery } from '../../core/cqrs/queries/impl/search-instruments.query';

@ApiTags('Instruments')
@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly queryBus: QueryBus) {}
  
  @Get()
  @ApiOperation({
    summary: 'Buscar activos en el mercado',
    description: 'Devuelve un listado de activos que coincidan con el término de búsqueda, ya sea por ticker o por nombre. Si no se envía un término, devuelve todos los activos.',
  })
  @ApiQuery({ name: 'search', description: 'Término de búsqueda (ej: "PAMP", "Galicia")', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Activos encontrados. Devuelve un array de instrumentos.' })
  search(@Query('search') searchQuery: string) {
    return this.queryBus.execute(new SearchInstrumentsQuery(searchQuery || ''));
  }
}
