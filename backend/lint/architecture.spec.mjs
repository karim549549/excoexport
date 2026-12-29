import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint({ cwd: path.resolve(import.meta.dirname, '..') });

async function messages(file, code) {
  const [result] = await eslint.lintText(code, { filePath: `src/${file}` });
  return result.messages.map(({ message }) => message).join('\n');
}

describe('architecture lint', () => {
  it.each([
    ['orders/helpers/price.ts', 'export const a = 1;', 'has no place'],
    [
      'orders/orders.controller.ts',
      "import './handlers/order-query.handler';",
      'Use its own service',
    ],
    [
      'orders/orders.controller.ts',
      'class A { b(@Body() c: string) { return c; } }',
      'needs a schema',
    ],
    [
      'orders/orders.service.ts',
      "import 'drizzle-orm';",
      'Use a query handler',
    ],
    [
      'orders/orders.service.ts',
      "import '../catalog/handlers/catalog-query.handler';",
      'through its service only',
    ],
    [
      'orders/handlers/order-query.handler.ts',
      "import '../orders.service';",
      'only the database',
    ],
    [
      'orders/handlers/order-query.handler.ts',
      'export class OrderQueryHandler {}',
      'must extend BaseQueryHandler',
    ],
    [
      'orders/policies/order-pricing.policy.ts',
      "import '../orders.service';",
      'plain values',
    ],
    [
      'orders/orchestration/checkout.orchestrator.ts',
      'class A { execute() {} other() {} }',
      'one method, execute',
    ],
    [
      'orders/orders.module.ts',
      '@Module({ exports: [OrderQueryHandler] }) class A {}',
      'exports its service',
    ],
  ])('refuses %s: %s', async (file, code, expected) => {
    expect(await messages(file, code)).toContain(expected);
  });
});
