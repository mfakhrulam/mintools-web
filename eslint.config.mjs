import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import boundaries from 'eslint-plugin-boundaries';

/**
 * Arsitektur satu arah:
 *   route (app/) → features → entities → shared/ui (atom → molecule → organism) + shared/lib|api
 * Aturan boundaries hanya diterapkan pada berkas TS/TSX; CSS diatur lewat load-styles.ts.
 */
const boundariesConfig = {
  files: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    // Resolusi alias tsconfig (@/* → src/*) untuk plugin boundaries.
    'import/resolver': {
      typescript: { alwaysTryTypes: true, project: './tsconfig.json' },
      node: { extensions: ['.js', '.jsx', '.ts', '.tsx'] },
    },
    'boundaries/elements': [
      // Primitive shadcn/ui hasil generate (Base UI + Tailwind). Domain-agnostic,
      // hanya boleh memakai sesama shadcn dan shared/lib|api.
      { type: 'shadcn', pattern: 'src/shared/ui/shadcn', partialMatch: false },
      { type: 'atom', pattern: 'src/shared/ui/atoms', partialMatch: false },
      { type: 'molecule', pattern: 'src/shared/ui/molecules', partialMatch: false },
      { type: 'organism', pattern: 'src/shared/ui/organisms', partialMatch: false },
      { type: 'shared', pattern: 'src/shared/lib', partialMatch: false },
      { type: 'shared', pattern: 'src/shared/api', partialMatch: false },
      {
        type: 'entity',
        pattern: 'src/entities/*',
        partialMatch: false,
        capture: ['entity'],
      },
      {
        type: 'feature',
        pattern: 'src/features/*',
        partialMatch: false,
        capture: ['feature'],
      },
      { type: 'app', pattern: 'src/app', partialMatch: false },
      { type: 'route', pattern: 'app', partialMatch: false },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        policies: [
          // shared/lib & shared/api boleh saling memakai.
          { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },

          // Komponen shadcn hanya boleh memakai sesama shadcn + shared.
          {
            from: { element: { type: 'shadcn' } },
            allow: { to: { element: { types: ['shadcn', 'shared'] } } },
          },

          // Atom hanya boleh memakai shadcn + shared (tanpa domain).
          {
            from: { element: { type: 'atom' } },
            allow: { to: { element: { types: ['shadcn', 'shared'] } } },
          },
          // Molekul = atom + shadcn + shared.
          {
            from: { element: { type: 'molecule' } },
            allow: { to: { element: { types: ['atom', 'shadcn', 'shared'] } } },
          },
          // Organism generik = atom + molekul + shadcn + shared.
          {
            from: { element: { type: 'organism' } },
            allow: { to: { element: { types: ['atom', 'molecule', 'shadcn', 'shared'] } } },
          },

          // Entity = shared UI/lib + entity lain hanya lewat public entry (index.ts).
          {
            from: { element: { type: 'entity' } },
            allow: {
              to: { element: { types: ['atom', 'molecule', 'organism', 'shadcn', 'shared'] } },
            },
          },
          {
            from: { element: { type: 'entity' } },
            allow: {
              to: {
                element: {
                  type: 'entity',
                  captured: { entity: '{{ from.element.captured.entity }}' },
                },
              },
            },
          },

          // Feature = shared UI/lib + entity (public entry) + fiturnya sendiri.
          {
            from: { element: { type: 'feature' } },
            allow: {
              to: { element: { types: ['atom', 'molecule', 'organism', 'shadcn', 'shared'] } },
            },
          },
          {
            from: { element: { type: 'feature' } },
            allow: { to: { element: { type: 'entity', fileInternalPath: 'index.ts' } } },
          },
          {
            from: { element: { type: 'feature' } },
            allow: {
              to: {
                element: {
                  type: 'feature',
                  captured: { feature: '{{ from.element.captured.feature }}' },
                },
              },
            },
          },

          // Route (app/) = app layer + shared + fitur/entity lewat index.ts saja.
          {
            from: { element: { type: 'route' } },
            allow: {
              to: { element: { types: ['app', 'atom', 'molecule', 'organism', 'shadcn', 'shared'] } },
            },
          },
          {
            from: { element: { type: 'route' } },
            allow: { to: { element: { type: 'feature', fileInternalPath: 'index.ts' } } },
          },
          {
            from: { element: { type: 'route' } },
            allow: { to: { element: { type: 'entity', fileInternalPath: 'index.ts' } } },
          },

          // App layer = composition root: provider, shell, dan pemuat CSS global.
          {
            from: { element: { type: 'app' } },
            allow: {
              to: { element: { types: ['app', 'atom', 'molecule', 'organism', 'shadcn', 'shared'] } },
            },
          },
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { type: 'feature' } } },
          },
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { type: 'entity' } } },
          },
        ],
      },
    ],
  },
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'coverage/**',
    'node_modules/**',
  ]),
  boundariesConfig,
]);
