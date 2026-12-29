import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponses } from '../common/decorators/api-error-responses.decorator';
import { ApiSchemaResponse } from '../common/decorators/api-schema-response.decorator';
import { type HealthDto, HealthSchema } from './dto/health.dto';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Whether the API can reach its database' })
  @ApiSchemaResponse({
    status: 200,
    description: 'Ready',
    schema: HealthSchema,
  })
  @ApiErrorResponses()
  check(): Promise<HealthDto> {
    return this.healthService.check();
  }
}
