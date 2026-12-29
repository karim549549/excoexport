import path from 'node:path';

/*
 * The architecture as lint rules, so breaking it fails `npm run lint` and the message says what to do.
 * The rules themselves are explained in docs/architecture.md.
 */

/** Where each kind of file lives, relative to src/. Anything else is refused. */
const PLACES = [
  /^(main|migrate|seed|app\.module)\.ts$/,
  /^config\/(app-config\.module|env\.schema)\.ts$/,
  /^database\/(database|tables|database\.module)\.ts$/,
  /^swagger\/api-docs\.ts$/,
  /^common\/decorators\/[a-z-]+\.decorator\.ts$/,
  /^common\/dto\/[a-z-]+\.dto\.ts$/,
  /^common\/exceptions\/[a-z-]+\.exception\.ts$/,
  /^common\/filters\/[a-z-]+\.filter\.ts$/,
  /^common\/handlers\/base-[a-z]+\.handler\.ts$/,
  /^common\/pipes\/[a-z-]+\.pipe\.ts$/,
  /^common\/services\/[a-z-]+\.service\.ts$/,
  /^([a-z-]+)\/\1\.(module|service|controller)\.ts$/,
  /^[a-z-]+\/dto\/[a-z-]+\.dto\.ts$/,
  /^[a-z-]+\/exceptions\/[a-z-]+\.exception\.ts$/,
  /^[a-z-]+\/handlers\/[a-z-]+-(query|validation)\.handler\.ts$/,
  /^[a-z-]+\/policies\/[a-z-]+\.policy\.ts$/,
  /^[a-z-]+\/orchestration\/[a-z-]+\.orchestrator\.ts$/,
];

const SHARED_FOLDERS = new Set(['common', 'config', 'database', 'swagger']);

/** What each kind may not import, by the end of the imported path. */
const FORBIDDEN_IMPORTS = [
  {
    from: /\.controller\.ts$/,
    to: /\.(handler|policy|orchestrator)$|database\//,
    use: 'its own service',
  },
  {
    from: /\.service\.ts$/,
    except: /^common\//,
    to: /database\/|^drizzle-orm|^pg$/,
    use: 'a query handler, and TransactionManager for transactions',
  },
  {
    from: /\.orchestrator\.ts$/,
    to: /database\/|^drizzle-orm|^pg$|\.orchestrator$/,
    use: 'a query handler, and TransactionManager for transactions',
  },
  {
    from: /-query\.handler\.ts$/,
    to: /\.(service|policy|orchestrator)$|validation|exception/,
    use: 'only the database, and let the caller decide',
  },
  {
    from: /-validation\.handler\.ts$/,
    to: /\.(service|policy|orchestrator)$|-query\.handler$|database\/|^drizzle-orm/,
    use: 'the data the flow hands in',
  },
  {
    from: /\.policy\.ts$/,
    to: /^\.|^drizzle-orm|^pg$/,
    use: 'plain values passed in by the flow',
  },
];

const locate = (filename) => {
  const parts = filename.split(path.sep).join('/').split('/src/');
  return parts.length > 1 ? parts.at(-1) : null;
};

const filePlace = {
  create: (context) => ({
    Program(node) {
      const file = locate(context.filename);
      if (file && !PLACES.some((place) => place.test(file))) {
        context.report({
          node,
          message: `src/${file} has no place in the architecture. Use one of the folders and suffixes in docs/architecture.md.`,
        });
      }
    },
  }),
};

const layers = {
  create: (context) => {
    const file = locate(context.filename);
    if (!file) return {};
    const rules = FORBIDDEN_IMPORTS.filter(
      ({ from, except }) => from.test(file) && !except?.test(file),
    );
    const module = file.split('/')[0];

    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        const broken = rules.find(({ to }) => to.test(source));
        if (broken) {
          context.report({
            node,
            message: `Do not import ${source} here. Use ${broken.use}.`,
          });
        }
        if (!source.startsWith('.') || !file.includes('/')) return;

        const target = path.posix.join(path.posix.dirname(file), source);
        const owner = target.split('/')[0];
        const isOtherModule = owner !== module && !SHARED_FOLDERS.has(owner);
        if (isOtherModule && !/\.(service|module)$/.test(target)) {
          context.report({
            node,
            message: `Reach the ${owner} module through its service only.`,
          });
        }
      },
    };
  },
};

const orchestratorShape = {
  create: (context) => ({
    ClassBody(node) {
      if (!context.filename.endsWith('.orchestrator.ts')) return;
      for (const member of node.body) {
        const isMethod =
          member.type === 'MethodDefinition' && member.kind === 'method';
        if (isMethod && member.key.name !== 'execute') {
          context.report({
            node: member,
            message:
              'An orchestrator has one method, execute, with the whole flow in it. Move other logic to a policy, handler or service.',
          });
        }
      }
    },
  }),
};

const handlerBase = {
  create: (context) => ({
    ClassDeclaration(node) {
      const kind = /-(query|validation)\.handler\.ts$/.exec(
        context.filename,
      )?.[1];
      if (!kind || path.basename(context.filename).startsWith('base-')) return;
      const base =
        kind === 'query' ? 'BaseQueryHandler' : 'BaseValidationHandler';
      if (node.superClass?.name !== base) {
        context.report({ node, message: `This handler must extend ${base}.` });
      }
    },
  }),
};

const moduleSurface = {
  create: (context) => ({
    'Decorator Property[key.name="exports"] ArrayExpression'(node) {
      const file = locate(context.filename);
      if (
        !file?.endsWith('.module.ts') ||
        SHARED_FOLDERS.has(file.split('/')[0])
      )
        return;
      if (
        node.elements.length !== 1 ||
        !node.elements[0].name?.endsWith('Service')
      ) {
        context.report({
          node,
          message: 'A module exports its service and nothing else.',
        });
      }
    },
  }),
};

export default {
  rules: {
    'file-place': filePlace,
    layers,
    'orchestrator-shape': orchestratorShape,
    'handler-base': handlerBase,
    'module-surface': moduleSurface,
  },
};
