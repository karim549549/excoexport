import { Injectable } from '@nestjs/common';
import type { HealthDto } from './dto/health.dto';
import { HealthQueryHandler } from './handlers/health-query.handler';

@Injectable()
export class HealthService {
  constructor(private readonly healthQueryHandler: HealthQueryHandler) {}

  async check(): Promise<HealthDto> {
    await this.healthQueryHandler.ping();
    return { status: 'ok' };
  }
}
