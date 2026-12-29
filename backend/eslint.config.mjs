import tseslint from 'typescript-eslint';
import architecture from './lint/architecture.mjs';

export default tseslint.config(
  { ignores: ['dist', 'drizzle'] },
  { linterOptions: { noInlineConfig: true } },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    plugins: { architecture },
    rules: {
      'architecture/file-place': 'error',
      'architecture/layers': 'error',
      'architecture/orchestrator-shape': 'error',
      'architecture/handler-base': 'error',
      'architecture/module-surface': 'error',
      'no-console': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { varsIgnorePattern: '^_$', argsIgnorePattern: '^_$' },
      ],
    },
  },
  {
    files: ['src/**/*.controller.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'IfStatement, ConditionalExpression, TryStatement, SwitchStatement',
          message: 'A controller only forwards to its service.',
        },
        {
          selector:
            'Decorator > CallExpression[callee.name=/^(Body|Query|Param)$/]:not(:has(Property[key.name="schema"]))',
          message: 'Every input needs a schema: @Body({ schema }).',
        },
      ],
    },
  },
);
