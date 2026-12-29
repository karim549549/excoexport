import type { SavedBundle } from '@bundle-builder/shared/api';
import type { BundleState } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { BaseQueryHandler } from '../../common/handlers/base-query.handler';
import { savedBundles } from '../../database/tables';

const COLUMNS = { id: savedBundles.id, state: savedBundles.state };

@Injectable()
export class SavedBundleQueryHandler extends BaseQueryHandler {
  async insert(state: BundleState): Promise<SavedBundle> {
    const [row] = await this.connection()
      .insert(savedBundles)
      .values({ state })
      .returning(COLUMNS);
    return row;
  }

  async findById(id: string): Promise<SavedBundle | null> {
    const [row] = await this.connection()
      .select(COLUMNS)
      .from(savedBundles)
      .where(eq(savedBundles.id, id));
    return row ?? null;
  }

  async updateState(
    id: string,
    state: BundleState,
  ): Promise<SavedBundle | null> {
    const [row] = await this.connection()
      .update(savedBundles)
      .set({ state })
      .where(eq(savedBundles.id, id))
      .returning(COLUMNS);
    return row ?? null;
  }
}
