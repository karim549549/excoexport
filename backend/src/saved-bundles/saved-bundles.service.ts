import type { SavedBundle } from '@bundle-builder/shared/api';
import type { BundleState } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { CatalogService } from '../catalog/catalog.service';
import { SavedBundleNotFoundException } from './exceptions/saved-bundle-not-found.exception';
import { SavedBundleQueryHandler } from './handlers/saved-bundle-query.handler';

@Injectable()
export class SavedBundlesService {
  constructor(
    private readonly catalogService: CatalogService,
    private readonly savedBundleQueryHandler: SavedBundleQueryHandler,
  ) {}

  async create(state: BundleState): Promise<SavedBundle> {
    await this.catalogService.validateBundle(state.quantities);
    return this.savedBundleQueryHandler.insert(state);
  }

  async get(id: string): Promise<SavedBundle> {
    const saved = await this.savedBundleQueryHandler.findById(id);
    if (!saved) throw new SavedBundleNotFoundException();
    return saved;
  }

  async update(id: string, state: BundleState): Promise<SavedBundle> {
    await this.catalogService.validateBundle(state.quantities);
    const saved = await this.savedBundleQueryHandler.updateState(id, state);
    if (!saved) throw new SavedBundleNotFoundException();
    return saved;
  }
}
