import { type Catalog, CatalogSchema } from '@bundle-builder/shared/catalog';
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponses } from '../common/decorators/api-error-responses.decorator';
import { ApiSchemaResponse } from '../common/decorators/api-schema-response.decorator';
import { CatalogService } from './catalog.service';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'Everything the bundle builder page shows' })
  @ApiSchemaResponse({
    status: 200,
    description: 'Steps, products and the starting bundle',
    schema: CatalogSchema,
  })
  @ApiErrorResponses(503)
  getCatalog(): Promise<Catalog> {
    return this.catalogService.getCatalog();
  }
}
