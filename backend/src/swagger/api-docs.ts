import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Serves the docs at /api-doc and the OpenAPI file at /api-doc-json. */
export function setupApiDocs(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Bundle Builder API')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(
    'api-doc',
    app,
    SwaggerModule.createDocument(app, config),
  );
}
