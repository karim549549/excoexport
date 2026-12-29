import {
  type SavedBundle,
  SavedBundleSchema,
} from '@bundle-builder/shared/api';
import {
  type BundleState,
  BundleStateSchema,
} from '@bundle-builder/shared/catalog';
import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponses } from '../common/decorators/api-error-responses.decorator';
import { ApiSchemaResponse } from '../common/decorators/api-schema-response.decorator';
import { SavedBundlesService } from './saved-bundles.service';

const IdSchema = SavedBundleSchema.shape.id;

@ApiTags('saved bundles')
@Controller('saved-bundles')
export class SavedBundlesController {
  constructor(private readonly savedBundlesService: SavedBundlesService) {}

  @Post()
  @ApiOperation({ summary: 'Save a system for later' })
  @ApiSchemaResponse({
    status: 201,
    description: 'The saved system and the id that opens it',
    schema: SavedBundleSchema,
  })
  @ApiErrorResponses(400, 503)
  create(
    @Body({ schema: BundleStateSchema }) state: BundleState,
  ): Promise<SavedBundle> {
    return this.savedBundlesService.create(state);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Open a saved system' })
  @ApiSchemaResponse({
    status: 200,
    description: 'The saved system',
    schema: SavedBundleSchema,
  })
  @ApiErrorResponses(400, 404)
  get(@Param('id', { schema: IdSchema }) id: string): Promise<SavedBundle> {
    return this.savedBundlesService.get(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace a saved system' })
  @ApiSchemaResponse({
    status: 200,
    description: 'The saved system',
    schema: SavedBundleSchema,
  })
  @ApiErrorResponses(400, 404, 503)
  update(
    @Param('id', { schema: IdSchema }) id: string,
    @Body({ schema: BundleStateSchema }) state: BundleState,
  ): Promise<SavedBundle> {
    return this.savedBundlesService.update(id, state);
  }
}
