// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const boundaryMessage =
  'Respeta los límites entre módulos: se importa solo por la API pública (index.ts). Ver PLAN.md, sección 5.';

/** Un módulo de negocio solo puede importar a otro por su `index.ts`. */
const onlyPublicApi = (...modules) =>
  modules.map((m) => ({ group: [`@${m}/*`, `!@${m}/index`], message: boundaryMessage }));

module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // Los componentes de UI usan selectores de atributo sobre elementos nativos (button[app-button]).
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-standalone': 'error',
      '@angular-eslint/no-input-rename': 'error',
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-inferrable-types': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },

  // --- Límites entre módulos ---
  // shared no conoce a core ni a los módulos.
  {
    files: ['src/app/shared/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@core/*', '@catalog/*', '@my-tabs/*', '@player/*', '@practice/*'],
              message: boundaryMessage,
            },
          ],
        },
      ],
    },
  },
  // Los módulos no tocan el layout de core.
  {
    files: ['src/app/{catalog,my-tabs,player,practice}/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@core/layout/*'], message: boundaryMessage }] },
      ],
    },
  },
  {
    files: ['src/app/catalog/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...onlyPublicApi('my-tabs', 'player', 'practice'),
            { group: ['@core/layout/*'], message: boundaryMessage },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/my-tabs/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...onlyPublicApi('catalog', 'player', 'practice'),
            { group: ['@core/layout/*'], message: boundaryMessage },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/player/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...onlyPublicApi('catalog', 'my-tabs', 'practice'),
            { group: ['@core/layout/*'], message: boundaryMessage },
          ],
        },
      ],
    },
  },
  // practice es una hoja: solo usa core/storage, core/navigation y shared.
  {
    files: ['src/app/practice/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@catalog/*', '@my-tabs/*', '@player/*'], message: boundaryMessage },
            { group: ['@core/layout/*'], message: boundaryMessage },
          ],
        },
      ],
    },
  },
);
